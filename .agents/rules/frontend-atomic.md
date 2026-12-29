---
trigger: glob
globs: "src/components/**, src/app/**, src/features/**"
description: "Padrões de UI, Atomic Design, acessibilidade e responsividade mobile-first."
---
# Diretrizes de Frontend & Atomic Design
1. Siga estritamente a hierarquia: `atoms` (sem estado de negócio), `molecules` (combinação simples), `organisms` (seções completas), `templates` (estrutura de página).
2. Design **mobile-first**: a maioria dos convidados abrirá o link pelo WhatsApp no celular. Botões de copiar Pix e endereço devem ter feedback visual imediato ("Copiado!").
3. Estilização limpa e acolhedora com Tailwind CSS, sem CSS inline desnecessário.
4. Extraia qualquer lógica complexa de UI para hooks customizados dentro de `src/features/<modulo>/hooks`.