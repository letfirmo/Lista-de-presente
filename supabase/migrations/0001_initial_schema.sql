-- ============================================================================
-- Migration: 0001_initial_schema.sql
-- Project: Personal Gift List (Zero Fees)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. ENUMS
-- ----------------------------------------------------------------------------
CREATE TYPE public.gift_type AS ENUM (
  'CASH_PIX',
  'EXTERNAL_LINK',
  'CROWDFUNDING',
  'FREE_GIFT'
);

CREATE TYPE public.gift_status AS ENUM (
  'AVAILABLE',
  'PARTIALLY_FUNDED',
  'RESERVED',
  'COMPLETED',
  'HIDDEN'
);

CREATE TYPE public.contribution_status AS ENUM (
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'CANCELLED'
);

CREATE TYPE public.pix_key_type AS ENUM (
  'CPF',
  'CNPJ',
  'EMAIL',
  'PHONE',
  'EVP'
);

-- ----------------------------------------------------------------------------
-- 2. UTILITY TRIGGER FOR updated_at
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 3. TABLE: delivery_addresses
-- Never directly readable by anon. Revealed only on explicit guest action via
-- controlled server-side flow.
-- ----------------------------------------------------------------------------
CREATE TABLE public.delivery_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label text NOT NULL CHECK (char_length(trim(label)) BETWEEN 2 AND 80),
  recipient_name text NOT NULL CHECK (char_length(trim(recipient_name)) BETWEEN 2 AND 120),
  street text NOT NULL CHECK (char_length(trim(street)) >= 2),
  number text NOT NULL CHECK (char_length(trim(number)) >= 1),
  complement text,
  neighborhood text NOT NULL CHECK (char_length(trim(neighborhood)) >= 2),
  city text NOT NULL CHECK (char_length(trim(city)) >= 2),
  state char(2) NOT NULL CHECK (state ~ '^[A-Z]{2}$'),
  postal_code varchar(9) NOT NULL CHECK (postal_code ~ '^[0-9]{5}-?[0-9]{3}$'),
  reference_notes text,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_delivery_addresses_owner_id
  ON public.delivery_addresses(owner_id);

CREATE UNIQUE INDEX uq_delivery_addresses_one_default_per_owner
  ON public.delivery_addresses(owner_id)
  WHERE is_default = true;

CREATE TRIGGER trg_delivery_addresses_updated_at
  BEFORE UPDATE ON public.delivery_addresses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. TABLE: gift_lists
-- Publicly readable when is_active = true, EXCEPT Pix fields which are
-- revoked from anon via column-level privileges.
-- ----------------------------------------------------------------------------
CREATE TABLE public.gift_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 120),
  subtitle text,
  description text,
  event_date date,
  cover_image_url text,
  pix_key_type public.pix_key_type NOT NULL,
  pix_key text NOT NULL CHECK (char_length(trim(pix_key)) >= 4),
  pix_recipient_name text NOT NULL CHECK (char_length(trim(pix_recipient_name)) BETWEEN 2 AND 60),
  pix_recipient_city text NOT NULL CHECK (char_length(trim(pix_recipient_city)) BETWEEN 2 AND 60),
  default_delivery_address_id uuid REFERENCES public.delivery_addresses(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_gift_lists_owner_id ON public.gift_lists(owner_id);
CREATE INDEX idx_gift_lists_active_slug ON public.gift_lists(slug) WHERE is_active = true;

CREATE TRIGGER trg_gift_lists_updated_at
  BEFORE UPDATE ON public.gift_lists
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. TABLE: gifts
-- All monetary values stored in integer cents.
-- ----------------------------------------------------------------------------
CREATE TABLE public.gifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_list_id uuid NOT NULL REFERENCES public.gift_lists(id) ON DELETE CASCADE,
  type public.gift_type NOT NULL,
  status public.gift_status NOT NULL DEFAULT 'AVAILABLE',
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 140),
  description text,
  category text,
  image_url text,
  price_cents integer CHECK (price_cents IS NULL OR price_cents > 0),
  target_amount_cents integer CHECK (target_amount_cents IS NULL OR target_amount_cents > 0),
  collected_amount_cents integer NOT NULL DEFAULT 0 CHECK (collected_amount_cents >= 0),
  min_contribution_cents integer CHECK (min_contribution_cents IS NULL OR min_contribution_cents > 0),
  allow_overfunding boolean NOT NULL DEFAULT false,
  external_url text,
  delivery_address_id uuid REFERENCES public.delivery_addresses(id) ON DELETE SET NULL,
  quantity_total integer NOT NULL DEFAULT 1 CHECK (quantity_total >= 1),
  quantity_claimed integer NOT NULL DEFAULT 0 CHECK (quantity_claimed >= 0),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT chk_gifts_quantity_bounds
    CHECK (quantity_claimed <= quantity_total),
  CONSTRAINT chk_gifts_cash_pix_requires_price
    CHECK (type <> 'CASH_PIX' OR price_cents IS NOT NULL),
  CONSTRAINT chk_gifts_external_link_requires_url
    CHECK (type <> 'EXTERNAL_LINK' OR (external_url IS NOT NULL AND external_url ~ '^https?://')),
  CONSTRAINT chk_gifts_crowdfunding_requires_target
    CHECK (type <> 'CROWDFUNDING' OR target_amount_cents IS NOT NULL)
);

CREATE INDEX idx_gifts_list_status_sort
  ON public.gifts(gift_list_id, status, sort_order, created_at);

CREATE INDEX idx_gifts_list_category
  ON public.gifts(gift_list_id, category);

CREATE TRIGGER trg_gifts_updated_at
  BEFORE UPDATE ON public.gifts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. TABLE: contributions
-- Stores reservations (EXTERNAL_LINK, FREE_GIFT) and Pix declarations
-- (CASH_PIX, CROWDFUNDING). Private guest contact is never exposed to anon.
-- ----------------------------------------------------------------------------
CREATE TABLE public.contributions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_list_id uuid NOT NULL REFERENCES public.gift_lists(id) ON DELETE CASCADE,
  gift_id uuid NOT NULL REFERENCES public.gifts(id) ON DELETE CASCADE,
  guest_name text NOT NULL CHECK (char_length(trim(guest_name)) BETWEEN 2 AND 100),
  guest_contact text,
  guest_message text CHECK (guest_message IS NULL OR char_length(guest_message) <= 600),
  is_message_public boolean NOT NULL DEFAULT true,
  amount_cents integer CHECK (amount_cents IS NULL OR amount_cents > 0),
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  pix_txid varchar(25) UNIQUE CHECK (pix_txid IS NULL OR pix_txid ~ '^[A-Za-z0-9]{4,25}$'),
  status public.contribution_status NOT NULL DEFAULT 'PENDING_CONFIRMATION',
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_contributions_gift_id ON public.contributions(gift_id);
CREATE INDEX idx_contributions_list_status ON public.contributions(gift_list_id, status, created_at DESC);
CREATE INDEX idx_contributions_public_messages
  ON public.contributions(gift_list_id, created_at DESC)
  WHERE is_message_public = true AND status <> 'CANCELLED' AND guest_message IS NOT NULL;

CREATE TRIGGER trg_contributions_updated_at
  BEFORE UPDATE ON public.contributions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS) & COLUMN-LEVEL PROTECTION
-- ----------------------------------------------------------------------------
ALTER TABLE public.delivery_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contributions ENABLE ROW LEVEL SECURITY;

-- 7.1 delivery_addresses: Owner only (zero public direct access)
REVOKE ALL ON public.delivery_addresses FROM anon;

CREATE POLICY "delivery_addresses_owner_all"
  ON public.delivery_addresses
  FOR ALL
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- 7.2 gift_lists: Public read for active lists (safe columns only); Owner full CRUD
REVOKE ALL ON public.gift_lists FROM anon;
GRANT SELECT (
  id,
  slug,
  title,
  subtitle,
  description,
  event_date,
  cover_image_url,
  is_active,
  created_at,
  updated_at
) ON public.gift_lists TO anon;

CREATE POLICY "gift_lists_public_read_active"
  ON public.gift_lists
  FOR SELECT
  TO anon
  USING (is_active = true);

CREATE POLICY "gift_lists_owner_all"
  ON public.gift_lists
  FOR ALL
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- 7.3 gifts: Public read for non-hidden gifts of active lists (without delivery_address_id); Owner full CRUD
REVOKE ALL ON public.gifts FROM anon;
REVOKE SELECT ON public.gifts FROM authenticated;
GRANT SELECT (
  id,
  gift_list_id,
  type,
  status,
  title,
  description,
  category,
  image_url,
  price_cents,
  target_amount_cents,
  collected_amount_cents,
  min_contribution_cents,
  allow_overfunding,
  external_url,
  quantity_total,
  quantity_claimed,
  sort_order,
  created_at,
  updated_at
) ON public.gifts TO anon, authenticated;

CREATE POLICY "gifts_public_read_active"
  ON public.gifts
  FOR SELECT
  TO anon, authenticated
  USING (
    status <> 'HIDDEN'
    AND EXISTS (
      SELECT 1
      FROM public.gift_lists gl
      WHERE gl.id = gifts.gift_list_id
        AND gl.is_active = true
    )
  );

CREATE POLICY "gifts_owner_all"
  ON public.gifts
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.gift_lists gl
      WHERE gl.id = gifts.gift_list_id
        AND gl.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.gift_lists gl
      WHERE gl.id = gifts.gift_list_id
        AND gl.owner_id = auth.uid()
    )
  );

-- 7.4 contributions: Owner full read/update; Guest writes ONLY via atomic RPC
-- Public read limited strictly to non-PII message columns for active public mural
REVOKE ALL ON public.contributions FROM anon;
GRANT SELECT (
  id,
  gift_list_id,
  gift_id,
  guest_name,
  guest_message,
  is_message_public,
  status,
  created_at
) ON public.contributions TO anon;

CREATE POLICY "contributions_public_messages_read"
  ON public.contributions
  FOR SELECT
  TO anon
  USING (
    is_message_public = true
    AND status <> 'CANCELLED'
    AND guest_message IS NOT NULL
    AND char_length(trim(guest_message)) > 0
    AND EXISTS (
      SELECT 1
      FROM public.gift_lists gl
      WHERE gl.id = contributions.gift_list_id
        AND gl.is_active = true
    )
    AND EXISTS (
      SELECT 1
      FROM public.gifts g
      WHERE g.id = contributions.gift_id
        AND g.status <> 'HIDDEN'
    )
  );

CREATE POLICY "contributions_owner_select"
  ON public.contributions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.gift_lists gl
      WHERE gl.id = contributions.gift_list_id
        AND gl.owner_id = auth.uid()
    )
  );

CREATE POLICY "contributions_owner_update"
  ON public.contributions
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.gift_lists gl
      WHERE gl.id = contributions.gift_list_id
        AND gl.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.gift_lists gl
      WHERE gl.id = contributions.gift_list_id
        AND gl.owner_id = auth.uid()
    )
  );

-- 7.5 Safe public mural view (exposes only public guest messages, zero PII)
CREATE OR REPLACE VIEW public.public_guest_messages
WITH (security_invoker = true) AS
SELECT
  c.id,
  c.gift_list_id,
  c.gift_id,
  g.title AS gift_title,
  c.guest_name,
  c.guest_message,
  c.created_at
FROM public.contributions c
INNER JOIN public.gifts g ON g.id = c.gift_id
INNER JOIN public.gift_lists gl ON gl.id = c.gift_list_id
WHERE gl.is_active = true
  AND g.status <> 'HIDDEN'
  AND c.status <> 'CANCELLED'
  AND c.is_message_public = true
  AND c.guest_message IS NOT NULL
  AND char_length(trim(c.guest_message)) > 0;

GRANT SELECT ON public.public_guest_messages TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 8. ATOMIC TRANSACTIONAL RPCs (CONCURRENCY CONTROL)
-- ----------------------------------------------------------------------------

-- 8.1 Atomic reservation / contribution (prevents race conditions via FOR UPDATE)
CREATE OR REPLACE FUNCTION public.claim_or_contribute_gift(
  p_gift_id uuid,
  p_guest_name text,
  p_guest_contact text DEFAULT NULL,
  p_guest_message text DEFAULT NULL,
  p_is_message_public boolean DEFAULT true,
  p_amount_cents integer DEFAULT NULL,
  p_quantity integer DEFAULT 1,
  p_pix_txid varchar(25) DEFAULT NULL
)
RETURNS public.contributions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_gift public.gifts%ROWTYPE;
  v_list_active boolean;
  v_effective_amount integer;
  v_initial_status public.contribution_status;
  v_new_gift_status public.gift_status;
  v_new_collected integer;
  v_new_claimed integer;
  v_contribution public.contributions%ROWTYPE;
BEGIN
  IF p_quantity IS NULL OR p_quantity < 1 THEN
    RAISE EXCEPTION 'INVALID_QUANTITY';
  END IF;

  -- Lock gift row to serialize concurrent guest actions
  SELECT g.*
    INTO v_gift
  FROM public.gifts g
  WHERE g.id = p_gift_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'GIFT_NOT_FOUND';
  END IF;

  SELECT gl.is_active
    INTO v_list_active
  FROM public.gift_lists gl
  WHERE gl.id = v_gift.gift_list_id;

  IF NOT COALESCE(v_list_active, false) OR v_gift.status = 'HIDDEN' THEN
    RAISE EXCEPTION 'GIFT_UNAVAILABLE';
  END IF;

  IF v_gift.type = 'CROWDFUNDING' THEN
    IF p_amount_cents IS NULL OR p_amount_cents <= 0 THEN
      RAISE EXCEPTION 'INVALID_AMOUNT';
    END IF;

    IF v_gift.min_contribution_cents IS NOT NULL AND p_amount_cents < v_gift.min_contribution_cents THEN
      RAISE EXCEPTION 'AMOUNT_BELOW_MINIMUM';
    END IF;

    IF NOT v_gift.allow_overfunding
       AND (v_gift.collected_amount_cents + p_amount_cents) > v_gift.target_amount_cents THEN
      RAISE EXCEPTION 'EXCEEDS_CROWDFUNDING_TARGET';
    END IF;

    v_effective_amount := p_amount_cents;
    v_initial_status := 'PENDING_CONFIRMATION';
    v_new_collected := v_gift.collected_amount_cents + v_effective_amount;
    v_new_gift_status := CASE
      WHEN v_new_collected >= v_gift.target_amount_cents THEN 'COMPLETED'
      ELSE 'PARTIALLY_FUNDED'
    END;

    UPDATE public.gifts
    SET collected_amount_cents = v_new_collected,
        status = v_new_gift_status
    WHERE id = v_gift.id;

    INSERT INTO public.contributions (
      gift_list_id, gift_id, guest_name, guest_contact, guest_message,
      is_message_public, amount_cents, quantity, pix_txid, status
    )
    VALUES (
      v_gift.gift_list_id, v_gift.id, trim(p_guest_name), NULLIF(trim(p_guest_contact), ''),
      NULLIF(trim(p_guest_message), ''), p_is_message_public, v_effective_amount, 1,
      p_pix_txid, v_initial_status
    )
    RETURNING * INTO v_contribution;

  ELSE
    -- CASH_PIX, EXTERNAL_LINK, FREE_GIFT (quantity-based reservation)
    IF v_gift.status IN ('RESERVED', 'COMPLETED')
       OR (v_gift.quantity_claimed + p_quantity) > v_gift.quantity_total THEN
      RAISE EXCEPTION 'GIFT_ALREADY_RESERVED';
    END IF;

    IF v_gift.type = 'CASH_PIX' THEN
      v_effective_amount := v_gift.price_cents * p_quantity;
      v_initial_status := 'PENDING_CONFIRMATION';
    ELSE
      v_effective_amount := NULL;
      v_initial_status := 'CONFIRMED';
    END IF;

    v_new_claimed := v_gift.quantity_claimed + p_quantity;
    v_new_gift_status := CASE
      WHEN v_new_claimed >= v_gift.quantity_total THEN 'RESERVED'
      ELSE 'AVAILABLE'
    END;

    UPDATE public.gifts
    SET quantity_claimed = v_new_claimed,
        status = v_new_gift_status
    WHERE id = v_gift.id;

    INSERT INTO public.contributions (
      gift_list_id, gift_id, guest_name, guest_contact, guest_message,
      is_message_public, amount_cents, quantity, pix_txid, status, confirmed_at
    )
    VALUES (
      v_gift.gift_list_id, v_gift.id, trim(p_guest_name), NULLIF(trim(p_guest_contact), ''),
      NULLIF(trim(p_guest_message), ''), p_is_message_public, v_effective_amount, p_quantity,
      p_pix_txid, v_initial_status,
      CASE WHEN v_initial_status = 'CONFIRMED' THEN now() ELSE NULL END
    )
    RETURNING * INTO v_contribution;
  END IF;

  RETURN v_contribution;
END;
$$;

-- Restrict direct execution: invoked only by server-side repository (service_role)
REVOKE ALL ON FUNCTION public.claim_or_contribute_gift FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_or_contribute_gift TO service_role;

-- 8.2 Atomic admin reconciliation (Confirm or Cancel & release gift)
CREATE OR REPLACE FUNCTION public.reconcile_contribution_status(
  p_contribution_id uuid,
  p_new_status public.contribution_status
)
RETURNS public.contributions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_contrib public.contributions%ROWTYPE;
  v_gift public.gifts%ROWTYPE;
  v_owner_id uuid;
  v_total_collected integer;
  v_total_claimed integer;
  v_all_confirmed boolean;
  v_next_gift_status public.gift_status;
BEGIN
  IF p_new_status NOT IN ('CONFIRMED', 'CANCELLED') THEN
    RAISE EXCEPTION 'INVALID_TARGET_STATUS';
  END IF;

  SELECT c.*
    INTO v_contrib
  FROM public.contributions c
  WHERE c.id = p_contribution_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'CONTRIBUTION_NOT_FOUND';
  END IF;

  SELECT gl.owner_id
    INTO v_owner_id
  FROM public.gift_lists gl
  WHERE gl.id = v_contrib.gift_list_id;

  IF auth.uid() IS NULL OR v_owner_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  SELECT g.*
    INTO v_gift
  FROM public.gifts g
  WHERE g.id = v_contrib.gift_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'GIFT_NOT_FOUND';
  END IF;

  -- Guard reactivation (CANCELLED -> CONFIRMED) against exceeding stock or target
  IF v_contrib.status = 'CANCELLED' AND p_new_status = 'CONFIRMED' THEN
    IF v_gift.type = 'CROWDFUNDING' THEN
      SELECT COALESCE(SUM(amount_cents), 0)
        INTO v_total_collected
      FROM public.contributions
      WHERE gift_id = v_gift.id AND status <> 'CANCELLED';

      IF NOT v_gift.allow_overfunding
         AND v_gift.target_amount_cents IS NOT NULL
         AND (v_total_collected + COALESCE(v_contrib.amount_cents, 0)) > v_gift.target_amount_cents THEN
        RAISE EXCEPTION 'EXCEEDS_CROWDFUNDING_TARGET';
      END IF;
    ELSE
      SELECT COALESCE(SUM(quantity), 0)
        INTO v_total_claimed
      FROM public.contributions
      WHERE gift_id = v_gift.id AND status <> 'CANCELLED';

      IF (v_total_claimed + v_contrib.quantity) > v_gift.quantity_total THEN
        RAISE EXCEPTION 'GIFT_ALREADY_RESERVED';
      END IF;
    END IF;
  END IF;

  UPDATE public.contributions
  SET status = p_new_status,
      confirmed_at = CASE WHEN p_new_status = 'CONFIRMED' THEN now() ELSE confirmed_at END,
      cancelled_at = CASE WHEN p_new_status = 'CANCELLED' THEN now() ELSE NULL END
  WHERE id = v_contrib.id
  RETURNING * INTO v_contrib;

  -- Recalculate gift aggregates cleanly from non-cancelled contributions
  IF v_gift.type = 'CROWDFUNDING' THEN
    SELECT COALESCE(SUM(amount_cents), 0)
      INTO v_total_collected
    FROM public.contributions
    WHERE gift_id = v_gift.id AND status <> 'CANCELLED';

    v_next_gift_status := CASE
      WHEN v_gift.status = 'HIDDEN' THEN 'HIDDEN'
      WHEN v_total_collected >= v_gift.target_amount_cents THEN 'COMPLETED'
      WHEN v_total_collected > 0 THEN 'PARTIALLY_FUNDED'
      ELSE 'AVAILABLE'
    END;

    UPDATE public.gifts
    SET collected_amount_cents = v_total_collected,
        status = v_next_gift_status
    WHERE id = v_gift.id;
  ELSE
    SELECT COALESCE(SUM(quantity), 0),
           COALESCE(BOOL_AND(status = 'CONFIRMED'), false)
      INTO v_total_claimed, v_all_confirmed
    FROM public.contributions
    WHERE gift_id = v_gift.id AND status <> 'CANCELLED';

    v_next_gift_status := CASE
      WHEN v_gift.status = 'HIDDEN' THEN 'HIDDEN'
      WHEN v_total_claimed >= v_gift.quantity_total AND v_all_confirmed THEN 'COMPLETED'
      WHEN v_total_claimed >= v_gift.quantity_total THEN 'RESERVED'
      ELSE 'AVAILABLE'
    END;

    UPDATE public.gifts
    SET quantity_claimed = v_total_claimed,
        status = v_next_gift_status
    WHERE id = v_gift.id;
  END IF;

  RETURN v_contrib;
END;
$$;

REVOKE ALL ON FUNCTION public.reconcile_contribution_status FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reconcile_contribution_status TO authenticated;
