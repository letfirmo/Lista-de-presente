# Arquitetura Técnica — Lista de Presentes Pessoal (Zero Taxas)

> **Status:** Aguardando aprovação  
> **Stack:** Next.js (App Router) · React · TypeScript (strict) · Tailwind CSS · Zod · Supabase (PostgreSQL + Auth + RLS)  
> **Convenções:** Código, identificadores, tipos e SQL em **Inglês**; interface do usuário, labels e mensagens em **Português (pt-BR)**; valores monetários sempre em **centavos (`integer`)** no banco e na lógica de negócio.

---

## 1. Visão Geral e Princípios Arquiteturais

O sistema é uma aplicação web **mobile-first** para listas de presentes pessoais com **taxa zero**, eliminando gateways de pagamento pagos ao gerar payloads **Pix estático padrão EMV (BR Code)** diretamente para a chave Pix do anfitrião.

### Princípios Inegociáveis

1. **Separação Estrita de Camadas:** Componentes React nunca executam queries de banco de dados. Todo acesso a dados passa por `src/server/repositories` e toda regra de negócio reside em `src/server/services`.
2. **Validação na Fronteira com Zod:** Todo formulário (client-side), Route Handler e Server Action valida entrada com schemas `zod` compartilhados.
3. **Dinheiro em Centavos (`integer`):** Todos os valores (`price_cents`, `target_amount_cents`, `collected_amount_cents`, `amount_cents`, `min_contribution_cents`) são inteiros positivos em centavos. A formatação para `R$ 0,00` (`Intl.NumberFormat('pt-BR')`) ocorre exclusivamente na camada de UI.
4. **Privacidade por Design (Zero Exposição Estática):**
   - A **chave Pix** nunca é enviada no HTML estático/SSR nem exposta em consultas públicas genéricas. O payload EMV é gerado sob demanda no servidor (`POST /api/pix/payload`) apenas quando o convidado inicia o pagamento.
   - O **endereço de entrega** nunca é incluído no payload inicial da página. Ele só é carregado sob demanda (`POST /api/gifts/[giftId]/delivery-address`) após ação explícita do convidado (ex.: clicar em *"Ver endereço de entrega"*).
   - Dados de contato dos convidados (`guest_contact`) são visíveis apenas para o anfitrião autenticado no `/admin`.
5. **Concorrência Segura (Zero Reserva Duplicada):** Reservas e contribuições são processadas por funções PostgreSQL atômicas (`SELECT ... FOR UPDATE`), impedindo que dois convidados reservem o último item disponível simultaneamente.
6. **Experiência Mobile-First (Fluxo WhatsApp):** A maioria dos acessos virá de links compartilhados no WhatsApp. Modais se comportam como *bottom sheets* no mobile, botões de copiar (Pix Copia e Cola e Endereço) dão feedback imediato (`"Copiado!"`), e o fluxo exige o mínimo de cliques sem cadastro obrigatório para convidados.

---

## 2. Arquitetura de Camadas e Estrutura de Diretórios

```mermaid
flowchart TD
    UI["UI Layer (Atoms / Molecules / Organisms / Templates)"]
    Hooks["Feature Hooks (src/features/*/hooks)"]
    Edge["App Router: Pages (RSC), Route Handlers (/api/*), Server Actions"]
    Zod["Validation Schemas (src/lib/schemas)"]
    Services["Domain Services (src/server/services)"]
    PixEngine["Pix EMV Engine (src/lib/pix/emv-brcode.ts)"]
    Repos["Repositories (src/server/repositories)"]
    DB["Supabase PostgreSQL (RLS + Atomic RPCs)"]

    UI --> Hooks
    Hooks --> Edge
    Edge --> Zod
    Edge --> Services
    Services --> PixEngine
    Services --> Repos
    Repos --> DB
```

### Estrutura Proposta de Pastas

```text
site_listas/
├── docs/
│   └── ARCHITECTURE.md
├── supabase/
│   └── migrations/
│       └── 0001_initial_schema.sql
└── src/
    ├── app/
    │   ├── (public)/
    │   │   ├── page.tsx
    │   │   └── l/
    │   │       └── [slug]/
    │   │           ├── page.tsx
    │   │           ├── presente/[giftId]/page.tsx
    │   │           └── recados/page.tsx
    │   ├── admin/
    │   │   ├── login/page.tsx
    │   │   ├── layout.tsx
    │   │   ├── page.tsx
    │   │   ├── listas/
    │   │   │   ├── page.tsx
    │   │   │   └── [listId]/presentes/page.tsx
    │   │   ├── contribuicoes/page.tsx
    │   │   └── enderecos/page.tsx
    │   └── api/
    │       ├── pix/payload/route.ts
    │       └── gifts/
    │           └── [giftId]/
    │               ├── delivery-address/route.ts
    │               └── contributions/route.ts
    ├── components/
    │   ├── atoms/
    │   ├── molecules/
    │   ├── organisms/
    │   └── templates/
    ├── features/
    │   ├── gifts/hooks/
    │   ├── pix/hooks/
    │   ├── crowdfunding/hooks/
    │   └── admin/hooks/
    ├── lib/
    │   ├── pix/
    │   │   └── emv-brcode.ts           # Gerador puro de BR Code (EMV + CRC16-CCITT)
    │   ├── schemas/                    # Schemas Zod compartilhados
    │   ├── supabase/
    │   │   ├── browser.ts              # Client para Auth no browser
    │   │   ├── server.ts               # Server client com cookies (SSR / Server Actions)
    │   │   └── admin.ts                # Service-role client (uso estrito em server repositories)
    │   └── formatters/
    │       └── currency.ts             # Formatação centavos <-> BRL
    ├── server/
    │   ├── repositories/
    │   │   ├── gift-list.repository.ts
    │   │   ├── gift.repository.ts
    │   │   ├── contribution.repository.ts
    │   │   └── delivery-address.repository.ts
    │   └── services/
    │       ├── gift-list.service.ts
    │       ├── gift.service.ts
    │       ├── pix.service.ts
    │       ├── contribution.service.ts
    │       └── delivery-address.service.ts
    └── types/
        ├── domain.ts                   # Enums estritos e entidades de domínio
        └── database.ts                 # Tipos gerados do Supabase
```

---

## 3. Fluxos dos 4 Tipos de Presente e Motor Pix EMV

Todos os presentes usam o enum estrito `GiftType`:
`CASH_PIX` | `EXTERNAL_LINK` | `CROWDFUNDING` | `FREE_GIFT`.

| Tipo | Campos-chave | Fluxo do Convidado | Efeito no Banco |
| :--- | :--- | :--- | :--- |
| **`CASH_PIX`** | `price_cents`, `quantity_total` | 1. Clica em *"Presentear via Pix"*<br>2. Backend gera BR Code EMV do valor fixo + `txid`<br>3. Escaneia QR Code ou usa *"Copiar Pix"*<br>4. Clica em *"Já fiz o Pix"*, informa nome e recado opcional | Cria `contribution` (`PENDING_CONFIRMATION`) com `pix_txid`; incrementa `quantity_claimed` atomicamente; marca `RESERVED` se atingir `quantity_total`. |
| **`EXTERNAL_LINK`** | `external_url`, `delivery_address_id` (ou padrão da lista), `quantity_total` | 1. Abre o item e vê link externo para a loja<br>2. Clica em *"Ver endereço de entrega"* (busca sob demanda + botão *"Copiar endereço"*)<br>3. Clica em *"Reservar presente"*, informa nome e recado opcional | Cria `contribution` (`CONFIRMED`); incrementa `quantity_claimed` atomicamente com `FOR UPDATE`; marca `RESERVED` se esgotar. |
| **`CROWDFUNDING`** | `target_amount_cents`, `collected_amount_cents`, `min_contribution_cents`, `allow_overfunding` | 1. Vê barra de progresso e meta<br>2. Escolhe valor sugerido ou digita valor livre em BRL<br>3. Backend gera BR Code EMV para o valor exato escolhido + `txid`<br>4. Paga no banco e clica em *"Confirmar contribuição"* com nome e recado | Cria `contribution` (`PENDING_CONFIRMATION`) com `amount_cents` e `pix_txid`; soma atomicamente em `collected_amount_cents`; atualiza status (`PARTIALLY_FUNDED` ou `COMPLETED`). |
| **`FREE_GIFT`** | `quantity_total`, `price_cents` (opcional/sugerido) | 1. Escolhe o item livre<br>2. Clica em *"Reservar presente"*, informa nome e recado opcional<br>3. Decide livremente onde comprar ou como entregar | Cria `contribution` (`CONFIRMED`); incrementa `quantity_claimed` atomicamente com `FOR UPDATE`; marca `RESERVED` se esgotar. |

### Reconciliação no `/admin` (Zero Gateway)

Como não há webhook bancário, contribuições Pix (`CASH_PIX` e `CROWDFUNDING`) entram como `PENDING_CONFIRMATION` já contabilizadas na disponibilidade/progresso para evitar duplicidade. No painel `/admin/contribuicoes`, o anfitrião confere o extrato usando o `pix_txid` e pode:
- **Confirmar recebimento (`CONFIRMED`):** mantém a contagem e, se todas as cotas de um `CASH_PIX` estiverem confirmadas, promove o presente para `COMPLETED`.
- **Cancelar (`CANCELLED`):** executa a RPC atômica de reconciliação que estorna `quantity_claimed` ou `collected_amount_cents` e retorna o item automaticamente para `AVAILABLE` ou `PARTIALLY_FUNDED`.

### Especificação do Motor Pix EMV Estático (`src/lib/pix/emv-brcode.ts`)

Implementação pura em TypeScript seguindo o **Manual de Padrões para Iniciação do Pix (BACEN)** em formato TLV (`Tag + Length + Value`):

- **`00`** Payload Format Indicator: `"01"`
- **`26`** Merchant Account Information:
  - `00`: GUI `"br.gov.bcb.pix"`
  - `01`: Chave Pix do anfitrião (normalizada conforme `pix_key_type`)
  - `02`: Descrição curta opcional (ASCII sem acentos)
- **`52`** Merchant Category Code: `"0000"`
- **`53`** Transaction Currency: `"986"` (BRL)
- **`54`** Transaction Amount: `amount_cents / 100` formatado com ponto decimal e 2 casas (ex.: `15000` -> `"150.00"`)
- **`58`** Country Code: `"BR"`
- **`59`** Merchant Name: normalizado (sem diacríticos, maiúsculas, máx. 25 caracteres)
- **`60`** Merchant City: normalizado (sem diacríticos, maiúsculas, máx. 15 caracteres)
- **`62`** Additional Data Field Template:
  - `05`: `txid` alfanumérico (`[A-Za-z0-9]`, máx. 25 caracteres, ex.: `PRES9F4A2B1C`) gravado na `contribution` para conferência no extrato
- **`63`** CRC16-CCITT (`0x1021`, valor inicial `0xFFFF`), 4 dígitos hexadecimais maiúsculos calculados sobre toda a string até `"6304"`.

```mermaid
sequenceDiagram
    actor Guest as Convidado (Mobile)
    participant UI as Modal Pix / Vaquinha
    participant API as Next.js Route Handler
    participant Svc as PixService / ContributionService
    participant DB as Supabase PostgreSQL

    Guest->>UI: Clica em "Presentear via Pix" (ou define valor na Vaquinha)
    UI->>API: POST /api/pix/payload { giftId, amountCents? }
    API->>Svc: Valida Zod + busca chave Pix via server repository
    Svc->>DB: Consulta gift + gift_list (server-side)
    DB-->>Svc: Dados do item + config Pix
    Svc->>Svc: Gera txid único + BR Code EMV (CRC16-CCITT)
    Svc-->>API: { brCode, txid, amountCents, recipientName, recipientCity }
    API-->>UI: Renderiza QR Code SVG + botão "Copiar Pix"
    Guest->>Guest: Paga no app do banco (taxa zero)
    Guest->>UI: Clica em "Já fiz o Pix" (nome + recado)
    UI->>API: POST /api/gifts/[giftId]/contributions
    API->>Svc: Valida Zod
    Svc->>DB: RPC claim_or_contribute_gift() [SELECT ... FOR UPDATE]
    DB-->>Svc: Contribution criada + Gift atualizado atomicamente
    Svc-->>UI: Confirmação + mensagem de agradecimento
```

---

## 4. Schema SQL Completo para Supabase

O schema abaixo contempla as 4 tabelas solicitadas (`delivery_addresses`, `gift_lists`, `gifts`, `contributions`), índices, constraints de integridade por tipo de presente, **Row Level Security (RLS)** em todas as tabelas, proteção em nível de coluna para a chave Pix, view segura para o mural público de recados e funções transacionais atômicas para reserva e reconciliação.

```sql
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

-- 7.3 gifts: Public read for non-hidden gifts of active lists; Owner full CRUD
REVOKE ALL ON public.gifts FROM anon;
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
) ON public.gifts TO anon;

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
REVOKE ALL ON public.contributions FROM anon;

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
CREATE OR REPLACE VIEW public.public_guest_messages AS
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

  IF v_owner_id <> auth.uid() THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  SELECT g.*
    INTO v_gift
  FROM public.gifts g
  WHERE g.id = v_contrib.gift_id
  FOR UPDATE;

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
```

---

## 5. Mapa de Rotas

### 5.1 Rotas Públicas (Convidados — Mobile-First)

| Rota | Tipo | Responsabilidade | Notas de Segurança / UX |
| :--- | :--- | :--- | :--- |
| `/` | RSC | Redireciona para a lista ativa principal (`/l/[slug]`) ou exibe vitrine caso existam múltiplas listas ativas. | Nenhum dado sensível carregado no SSR. |
| `/l/[slug]` | RSC + Ilhas Interativas | Página principal da lista: cabeçalho do evento, filtros (categoria, tipo, disponibilidade), grade de presentes e resumo do mural de recados. | Open Graph (OG) tags configuradas para preview bonito no WhatsApp. Não inclui chave Pix nem endereço no HTML. |
| `/l/[slug]/presente/[giftId]` | RSC + Ilha Interativa | Página dedicada de um presente específico (útil para compartilhamento direto de um item no WhatsApp). | Reutiliza os mesmos organismos de fluxo (`CashPixModal` / painel inline). |
| `/l/[slug]/recados` | RSC | Mural completo de recados públicos deixados pelos convidados. | Lê exclusivamente da view `public_guest_messages`. |

### 5.2 Rotas de API Públicas (Route Handlers — Validação Zod)

| Endpoint | Método | Input (Zod) | Comportamento |
| :--- | :--- | :--- | :--- |
| `/api/pix/payload` | `POST` | `{ giftId: uuid, amountCents?: int, quantity?: int }` | Valida disponibilidade/regras do presente (`CASH_PIX` ou `CROWDFUNDING`), busca chave Pix apenas no servidor, gera `txid` e BR Code EMV + CRC16. Rate-limited. |
| `/api/gifts/[giftId]/delivery-address` | `POST` | `{ confirmationIntent: true }` | Acionado apenas após clique explícito do convidado em item `EXTERNAL_LINK` ativo. Retorna endereço formatado + texto pronto para cópia. Rate-limited. |
| `/api/gifts/[giftId]/contributions` | `POST` | `{ guestName, guestContact?, guestMessage?, isMessagePublic, amountCents?, quantity?, pixTxid? }` | Valida dados com Zod e executa `claim_or_contribute_gift` via `ContributionService`. Trata conflitos (`GIFT_ALREADY_RESERVED` -> HTTP `409 Conflict`). |

### 5.3 Rotas Administrativas (`/admin` — Protegidas por Supabase Auth)

Todas as rotas `/admin/*` (exceto `/admin/login`) exigem sessão válida verificada no `middleware.ts` e revalidada em cada Server Component / Server Action (`requireAuthenticatedOwner()`). Mutações administrativas utilizam **Next.js Server Actions** validadas com Zod e delegadas a `src/server/services`.

| Rota | Responsabilidade |
| :--- | :--- |
| `/admin/login` | Autenticação do anfitrião (E-mail/Senha ou Magic Link via Supabase Auth). |
| `/admin` | Dashboard resumo: total de presentes, itens reservados, total arrecadado (declarado vs. confirmado em BRL), alerta de Pix pendentes de conferência e últimas atividades. |
| `/admin/listas` | Listagem e configuração de `gift_lists` (título, slug, data do evento, capa, chave Pix, endereço padrão, toggle ativo/inativo). |
| `/admin/listas/[listId]/presentes` | Gestão completa dos presentes da lista: criar/editar os 4 tipos (`CASH_PIX`, `EXTERNAL_LINK`, `CROWDFUNDING`, `FREE_GIFT`), ordenar (`sort_order`), ocultar (`HIDDEN`) ou remover. |
| `/admin/contribuicoes` | Caixa de entrada de reservas e Pix: filtros por status (`PENDING_CONFIRMATION`, `CONFIRMED`, `CANCELLED`), busca por `pix_txid`, exibição do contato privado do convidado, ações *"Confirmar recebimento"* e *"Cancelar e liberar item"*, além de moderação da visibilidade do recado. |
| `/admin/enderecos` | CRUD completo de `delivery_addresses` e definição do endereço padrão. |

---

## 6. Arquitetura de Componentes (Atomic Design)

Seguindo estritamente `.agents/rules/frontend-atomic.md`:
- **`atoms`:** primitivos sem estado de negócio.
- **`molecules`:** composição simples de átomos.
- **`organisms`:** seções completas e fluxos interativos, delegando lógica complexa aos hooks em `src/features/<modulo>/hooks`.
- **`templates`:** esqueletos de layout sem fetch de dados.

### 6.1 Atoms (`src/components/atoms/`)

| Componente | Responsabilidade |
| :--- | :--- |
| `Button` | Botão acessível com variantes (`primary`, `secondary`, `outline`, `ghost`, `danger`), tamanhos e estado `isLoading`. |
| `Badge` | Etiqueta visual compacta para status e tipos de presente. |
| `Input` / `Textarea` / `Select` | Controles de formulário padronizados com estados de foco e erro (`aria-invalid`). |
| `CurrencyInput` | Input com máscara pt-BR (`R$ 0,00`) que emite sempre valor inteiro em centavos (`number`). |
| `CopyButton` | Botão com API `navigator.clipboard` (+ fallback) e feedback visual imediato (`"Copiado!"` com ícone de check por 2s). |
| `ProgressBar` | Barra de progresso acessível (`role="progressbar"`, `aria-valuenow`) para itens `CROWDFUNDING`. |
| `ModalShell` | Container responsivo: *bottom sheet* no mobile e modal centralizado no desktop, com focus trap e fechamento por `Esc`. |
| `AvatarInitials` | Círculo com iniciais do convidado para o mural de recados. |
| `Skeleton` / `Spinner` | Estados de carregamento leves e sem layout shift. |
| `ExternalLinkAnchor` | Link externo seguro (`target="_blank" rel="noopener noreferrer"`) com ícone indicativo. |

### 6.2 Molecules (`src/components/molecules/`)

| Componente | Composição & Responsabilidade |
| :--- | :--- |
| `PriceDisplay` | Converte `cents: number` para BRL (`R$ 150,00`) com suporte a tamanhos e rótulos auxiliares. |
| `GiftTypeBadge` | Traduz `GiftType` para rótulo pt-BR amigável (`"Pix"`, `"Loja Online"`, `"Vaquinha"`, `"Presente Livre"`) + ícone. |
| `GiftStatusBadge` | Traduz `GiftStatus` (`"Disponível"`, `"Em andamento"`, `"Reservado"`, `"Concluído"`). |
| `CrowdfundingProgress` | Combina `ProgressBar` + `PriceDisplay` (arrecadado vs. meta) + percentual concluído. |
| `PixQrCodeBox` | Renderiza QR Code SVG do payload EMV + campo somente leitura + `CopyButton` (`"Copiar Pix Copia e Cola"`) + identificador `txid`. |
| `DeliveryAddressCard` | Exibe endereço desbloqueado (destinatário, logradouro, CEP, complemento, observações) + `CopyButton` (`"Copiar endereço completo"`). |
| `AmountPresetPicker` | Chips de valores sugeridos (ex.: `R$ 50`, `R$ 100`, `R$ 200`) integrados ao `CurrencyInput` para escolha rápida na Vaquinha. |
| `GiftFilterBar` | Pills roláveis horizontalmente (mobile-first) por categoria, filtro por tipo/disponibilidade e busca por nome. |
| `GuestMessageCard` | `AvatarInitials` + nome do convidado + nome do presente + recado formatado + data relativa. |
| `FormField` | Label + campo + mensagem de erro vinda do Zod + texto de ajuda. |
| `StatCard` | Card de KPI para o `/admin` (título, métrica formatada e subtítulo). |
| `EmptyState` / `ToastBanner` | Estados vazios amigáveis e notificações de retorno ao usuário. |

### 6.3 Organisms (`src/components/organisms/`)

#### Experiência Pública (Convidados)

| Componente | Responsabilidade |
| :--- | :--- |
| `GiftListHero` | Capa, título do evento, data, mensagem de boas-vindas e contagem resumida de presentes. |
| `GiftGrid` | Coordena `GiftFilterBar` + grade responsiva (1 coluna mobile, 2 tablet, 3 desktop) de `GiftCard` + `EmptyState`. |
| `GiftCard` | Card completo do presente: imagem, `GiftTypeBadge`, `GiftStatusBadge`, preço ou `CrowdfundingProgress`, e botão de ação principal adequado ao tipo. |
| `CashPixModal` | Fluxo completo do `CASH_PIX`: solicita BR Code sob demanda, exibe `PixQrCodeBox` e alterna para formulário de confirmação (*"Já fiz o Pix"*) com nome, contato opcional e recado. |
| `ExternalLinkModal` | Fluxo completo do `EXTERNAL_LINK`: botão para abrir a loja (`ExternalLinkAnchor`), botão explícito *"Ver endereço de entrega"* que carrega `DeliveryAddressCard` sob demanda, e formulário *"Reservar este presente"*. |
| `CrowdfundingModal` | Fluxo completo da `CROWDFUNDING`: `CrowdfundingProgress` + `AmountPresetPicker` -> gera BR Code EMV do valor exato -> `PixQrCodeBox` -> formulário *"Confirmar contribuição"*. |
| `FreeGiftModal` | Fluxo completo do `FREE_GIFT`: detalhes do item e formulário direto *"Reservar presente"* com recado opcional. |
| `GuestMessagesMural` | Seção com os recados públicos (`GuestMessageCard`) e paginação/carregamento incremental. |

#### Painel Administrativo (`/admin`)

| Componente | Responsabilidade |
| :--- | :--- |
| `AdminNavigation` | Sidebar fixa no desktop + barra superior/drawer no mobile com links para Dashboard, Listas, Contribuições e Endereços. |
| `AdminDashboardOverview` | Grid de `StatCard`s + banner de pendências Pix (`PENDING_CONFIRMATION`) + feed de reservas recentes. |
| `GiftListSettingsForm` | Formulário Zod para criar/editar lista, slug, capa, dados da chave Pix e endereço padrão. |
| `AdminGiftTable` | Tabela/cards responsivos de presentes com filtro, reordenação, alternância de visibilidade e ações rápidas. |
| `GiftEditorForm` | Formulário dinâmico que exibe campos específicos conforme o `GiftType` selecionado (`price_cents`, `external_url`, `target_amount_cents`, etc.). |
| `ContributionsReconciliationTable` | Lista reservas e contribuições com `pix_txid`, contato do convidado, recado e botões de reconciliação (*"Confirmar"* / *"Cancelar e liberar"*). |
| `DeliveryAddressManager` | Listagem e formulário CRUD de endereços de entrega com definição de endereço padrão. |

### 6.4 Templates (`src/components/templates/`)

| Template | Estrutura |
| :--- | :--- |
| `PublicListTemplate` | Layout acolhedor de coluna única centralizada (`max-w-5xl`), slots para Hero, Filtros fixos no topo, Grade de Presentes, Mural de Recados e Rodapé discreto. |
| `AdminLayoutTemplate` | Shell administrativo com `AdminNavigation`, cabeçalho da página (título + botão de ação primária) e área de conteúdo principal. |
| `AuthTemplate` | Layout minimalista centralizado para `/admin/login`. |

### 6.5 Hooks Customizados (`src/features/<modulo>/hooks/`)

| Hook | Responsabilidade |
| :--- | :--- |
| `src/features/gifts/hooks/useGiftFilters.ts` | Estado de busca, filtro por categoria, tipo e disponibilidade com sincronização opcional de query params. |
| `src/features/gifts/hooks/useReserveGift.ts` | Submissão de reserva (`EXTERNAL_LINK` e `FREE_GIFT`), tratamento de erro `409 Conflict` (item já reservado) e revalidação de estado. |
| `src/features/gifts/hooks/useRevealDeliveryAddress.ts` | Busca sob demanda do endereço de entrega após clique explícito do convidado, com cache em memória na sessão do modal. |
| `src/features/pix/hooks/usePixPayload.ts` | Chamada a `POST /api/pix/payload`, estados de loading/erro e geração do QR Code a partir do BR Code retornado. |
| `src/features/crowdfunding/hooks/useCrowdfundingContribution.ts` | Gerencia seleção do valor da vaquinha (centavos), validação de mínimo/saldo restante, geração do Pix exato e confirmação da contribuição. |
| `src/features/admin/hooks/useGiftForm.ts` | Controla estado condicional do formulário de criação/edição dos 4 tipos de presente com validação Zod. |
| `src/features/admin/hooks/useContributionActions.ts` | Invoca Server Actions de confirmação/cancelamento e atualização otimista na tabela de reconciliação. |

---

## 7. Checklist de Segurança, Privacidade e Qualidade

- **RLS obrigatório em 100% das tabelas** (`delivery_addresses`, `gift_lists`, `gifts`, `contributions`).
- **Chave Pix protegida:** colunas `pix_*` revogadas do role `anon`; nunca renderizadas em HTML estático; usadas exclusivamente no servidor ao montar o BR Code EMV.
- **Endereço protegido:** zero leitura direta para `anon`; entregue somente via endpoint controlado após clique intencional do convidado em um item `EXTERNAL_LINK` ativo.
- **Anti-abuso nas rotas públicas:** rate limiting por IP (ex.: limite de requisições por minuto em `/api/pix/payload`, `/api/gifts/[giftId]/delivery-address` e `/api/gifts/[giftId]/contributions`) + honeypot leve contra bots nos formulários de reserva.
- **Consistência transacional:** `SELECT ... FOR UPDATE` nas RPCs PostgreSQL evita *double-booking* e inconsistência na barra de progresso da vaquinha.
- **Testes essenciais previstos:**
  - Testes unitários do motor Pix EMV (`emv-brcode.ts`): validação de TLV, normalização de acentos, formatação de centavos e checksum CRC16-CCITT.
  - Testes unitários dos schemas Zod e formatadores de moeda BRL.
  - Testes de integração das regras de serviço (incluindo tentativa de reserva concorrente e estorno de contribuição cancelada).

---

## 8. Plano de Implementação Sugerido (Pós-Aprovação)

1. **Fase 1 — Fundação & Banco de Dados:** Setup do projeto Next.js (App Router, TypeScript strict, Tailwind CSS, Zod, Supabase clients), aplicação da migration SQL (`0001_initial_schema.sql`) e tipos de domínio (`src/types/domain.ts`).
2. **Fase 2 — Motor Pix EMV & Camada Server:** Implementação + testes unitários de `emv-brcode.ts`, repositories (`src/server/repositories`), services (`src/server/services`) e Route Handlers públicos (`/api/*`).
3. **Fase 3 — Design System (Atomic Design) & Experiência Pública:** Criação de `atoms`, `molecules`, `organisms` públicos e `PublicListTemplate`, cobrindo os 4 fluxos (`CASH_PIX`, `EXTERNAL_LINK`, `CROWDFUNDING`, `FREE_GIFT`) em layout mobile-first.
4. **Fase 4 — Painel `/admin` & Autenticação:** Login com Supabase Auth, middleware de proteção, CRUD de listas, presentes e endereços, e tela de reconciliação de contribuições.
5. **Fase 5 — Polimento, Segurança & Verificação:** Rate limiting, metadados Open Graph (WhatsApp), acessibilidade, revisão mobile e validação end-to-end dos 4 fluxos.
