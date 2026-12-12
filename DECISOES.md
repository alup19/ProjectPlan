# Decisões de implementação

- O projeto fica no workspace autorizado, embora a especificação e a planilha estejam em Downloads.
- A primeira versão inicializa sem catálogo e oferece importação do XLSX. A importação substitui o catálogo após confirmação.
- A tela principal prioriza catálogo, pedidos e backup para uso offline. Cadastro avançado de clientes, edição completa de grupos, PDF e atualização assistida do PWA ficam para iterações seguintes.

- A exportação de pedidos usa o XLSX original em public/template-pedido.xlsx como modelo, mantendo estilos, larguras, destaques, bordas e fórmulas com cache. Pedidos com códigos fora do modelo usam o gerador alternativo.
