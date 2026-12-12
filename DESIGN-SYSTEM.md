# Design system

## Direção

Interface de gestão comercial em azul e neutros, com superfícies claras, bordas discretas e tipografia de sistema. O tema escuro usa os mesmos papéis de cor quando o aparelho está configurado para modo escuro.

## Tokens

Os tokens ficam em src/style.css no seletor :root:

- Aplicação/superfícies: --app, --surface, --surface-2
- Texto: --text, --text-secondary, --text-muted
- Estrutura: --border, --control
- Ação e seleção: --primary, --primary-hover, --primary-soft
- Estados: --success, --success-soft, --warning, --warning-soft, --danger, --danger-soft
- Geometria: --radius-control, --radius-panel

## Componentes compartilhados

src/ui/components.tsx exporta:

- Button: variantes primary, secondary, quiet e danger
- PageHeader: descrição da tela e ação principal
- StatusBadge: estados com rótulo, cor e forma consistentes
- EmptyState: mensagem para listas sem dados

Os formulários usam rótulos visíveis, foco evidente e botões com altura mínima de 44 px. As caixas de diálogo nativas gerenciam foco e retorno ao fechar.

## Layout e responsividade

- Até 899 px: navegação inferior, com safe area no iPhone.
- A partir de 900 px: navegação lateral fixa e área principal ampliada.
- Busca, linhas de produto e controles se adaptam em 520 px.
- Transições respeitam prefers-reduced-motion; foco permanece visível por teclado.

## Uso em telas novas

Use os tokens CSS e PageHeader, Button, StatusBadge e EmptyState. Use texto e cor juntos para comunicar estados. Mantenha valores monetários com números tabulares e preserve o idioma e a moeda configurados pelo produto.
