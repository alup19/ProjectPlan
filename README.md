# Pedidos PWA

Aplicativo instalável para montar pedidos offline, importar o catálogo da planilha, calcular totais e exportar XLSX. Os dados ficam no IndexedDB do aparelho.

## Rodar localmente

Execute npm install e npm run dev. Para validar use npm test e npm run build.

A publicação deve servir a pasta dist/ em HTTPS (Cloudflare Pages, Netlify ou GitHub Pages). No Android, abra no Chrome e use Instalar app. No iPhone, abra no Safari e use Compartilhar → Adicionar à Tela de Início.

## Privacidade

Não há servidor nem conta. A limpeza dos dados do navegador pode apagar o catálogo e pedidos; faça backup antes de trocar de aparelho. Arquivos só saem do dispositivo quando você escolhe compartilhar ou exportar.
