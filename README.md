# Doses à beira-leito — UTI

Calculadora de doses para sedação contínua, sequência rápida de intubação (SRI) e
titulação de noradrenalina, para uso à beira-leito.

Desenvolvido pelo Programa de Residência Médica em Medicina Intensiva, para uso
nas UTIs do Hospital Universitário São Francisco de Paula.

## Rodar localmente

```bash
npm install
npm run dev
```

## Build de produção

```bash
npm run build
npm run preview
```

## Publicar no Vercel

1. Suba esta pasta inteira para um repositório no GitHub (mantendo a estrutura de arquivos).
2. Em vercel.com, escolha **Add New → Project** e selecione o repositório.
3. O Vercel detecta automaticamente o framework **Vite** e preenche:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
4. Clique em **Deploy**.

Nenhuma variável de ambiente é necessária — o app não depende de backend.
