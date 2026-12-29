---
trigger: glob
globs: "src/server/**, supabase/**"
description: "Regras de banco de dados, segurança RLS e serviços."
---
# Diretrizes de Backend & Dados
1. Toda tabela no Supabase deve ter Row Level Security (RLS) habilitado: leitura pública apenas para listas ativas e itens; escrita administrativa apenas para o usuário autenticado (dono da lista).
2. Use transações ou atualizações atômicas ao reservar um presente para evitar que dois convidados reservem o mesmo item simultaneamente.
3. Os 4 tipos de presente devem ser tipados via enum estrito: `CASH_PIX`, `EXTERNAL_LINK`, `CROWDFUNDING`, `FREE_GIFT`.