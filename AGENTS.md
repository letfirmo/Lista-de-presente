# Projeto: Lista de Presentes Pessoal (Zero Taxas)

## Stack & Idioma
- Stack: Next.js (App Router), React, TypeScript (strict), Tailwind CSS, Zod, Supabase.
- Código (variáveis, funções, commits, tipos): sempre em Inglês.
- Interface do usuário (textos, labels, mensagens de erro): sempre em Português (pt-BR).

## Regras de Arquitetura
- Nunca misture queries de banco direto em componentes React. Use `src/server/repositories` e `src/server/services`.
- Valide todos os inputs de formulários e APIs com `zod`.
- Todos os valores monetários devem ser armazenados no banco em **centavos (integer)** para evitar erro de ponto flutuante, formatando para BRL apenas na camada de UI.
- O Pix deve ser 100% direto via payload estático EMV (BR Code) + QR Code, sem gateways pagos.
- Nunca exponha dados sensíveis (chave Pix completa no HTML estático se não necessário, ou endereço de entrega antes da ação do usuário) sem o fluxo previsto.