# Portfólio João Vitor — Intro Animada em Camadas

Implementação da intro com parallax, movimento ambiente sutil e transição contínua para a seção **Sobre** (com notebook em perspectiva e cachoeira de código atravessando para **Projetos**).

## Estrutura do projeto

```text
portfolio_intro_parallax/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    ├── background_optmized.webp   (1980×1114 — fundo)
    ├── person_optmized.webp       (1980×1114 — desenvolvedor)
    ├── computer_optmized.webp     (1980×1114 — monitor, teclado e mouse)
    └── elements_optmized.webp     (1980×1114 — elementos gráficos flutuantes)
```

## Como abrir

Basta descompactar o arquivo e abrir `index.html` no navegador (não exige servidor local nem build).

## Como ajustar a intensidade das animações

No topo de `script.js`, o objeto `SCENE_CONFIG` centraliza todos os valores de:

- `baseScale`: escala inicial de segurança contra bordas vazias durante o parallax.
- `ambient`: velocidade e amplitude dos loops suaves quando a página está parada.
- `scroll`: deslocamento, dispersão e tempo de transição (`pinEnd` / `scrub`) para `desktop`, `tablet` e `mobile`.

## Arquitetura de animação

Cada camada possui dois wrappers independentes:

- `.scene-layer`: controlado pela animação de entrada e pelo parallax/transição no scroll.
- `.scene-layer-ambient`: controlado exclusivamente pelo movimento ambiente contínuo.

Dessa forma, o loop ambiente nunca interfere nem sobrescreve os valores controlados pelo `ScrollTrigger`.
