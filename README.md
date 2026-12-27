# 🎭 LARPOU! — O Jogo do Larper

Party game PWA brasileiro para descobrir **com o que seus amigos estão larpando** — com **Sala Online em tempo real**, **QR Code de acesso rápido**, **Modo Escuro**, **4 modos de jogo** e **modo 1 Celular offline**!

> **Jogar agora:** https://ismaeldantas.github.io/larpou/

---

## 🎮 4 Modos de Jogo (**222 cartas no total!**)
1. **🎯 Descubra o LARP (`86` cartas):** 1 jogador recebe uma persona secreta + dicas de atuação, jargões e missão bônus. A mesa interroga pra descobrir o que ele está larpando! Na Sala Online, os amigos digitam chutes e mandam **Plot Twists secretos ao vivo**.
2. **🕵️ Acha o Poser (`64` temas em 6 decks):** Todos recebem o mesmo tema de especialista, menos **1 Larper** (ou **2 Larpers** para 5+ jogadores!) que recebe só a categoria + dicas + **jargões de camuflagem clicáveis** pra blefar! Conta com **timer sincronizado de 90s**, **perguntas pra apertar os suspeitos (`🎲 Outra`)** e **placar de quem votou em quem** na revelação!
   - **6 temas:** `Pop & Net BR`, `Cult & Trends`, `Raiz & Boteco`, `Nichos Aleatórios`, `Profissões` e `Esportes`.
3. **🦆 Nem a Pato! (LARPOU?) (`72` fatos em 7 categorias):** Cada jogador sobe o palpite numérico tentando não exagerar (pode dobrar com `2× Dobrei!`). Achou que o amigo larpou? Aperte **`🦆 LARPOU!`**:
   - Era larp (palpite > resposta real): você ganha **`+1 pt`**!
   - Era verdade (palpite ≤ resposta real): você perde **`-1 pt`** e o autor ganha **`+1 pt`** (`+2 pts` se cravar na mosca!).
4. **⚡ Relâmpago 30s:** Todo mundo vê o LARP! Sobreviva 30 segundos de perguntas absurdas sem rir nem gaguejar.

---

## ✨ Recursos v5
- **📱 QR Code instantâneo (SVG nativo):** botão **QR Code do Site** na home e QR Code grande direto no lobby da **Sala Online** (`?sala=XXXX`) — sempre em moldura branca escaneável mesmo no modo escuro!
- **🌙 Modo Escuro completo:** botão no topo com persistência (`localStorage`) e suporte a `prefers-color-scheme`.
- **🔄 Sincronização blindada:** conexões MQTT sobre WSS **redundantes em paralelo** (`broker.emqx.io` + `broker.hivemq.com`) + `BroadcastChannel`, fila até `SUBACK`, deduplicação de eco próprio, controle de revisão (`rev`), timers imunes a relógio desajustado, heartbeat de 4s do Host e atualização de tela **sem nunca apagar o que você está digitando**!
- **⚡ Service Worker `larpou-v5` (network-first):** atualizações de código chegam na hora sem precisar limpar cache manualmente.

---

## 🃏 Baralhos Brasileiros (`86` LARP + `64` Poser + `72` Nem a Pato + Deck da Galera)
- **Descubra o LARP / Relâmpago:** **🍿 Pop & Fandom (12)**, **💀 Shitpost & Net BR (12)**, **🎯 Nichos Aleatórios (12)**, **💼 Faria Lima (10)**, **🎬 Cult & Esnobe (10)**, **🥂 Ostentação (10)**, **🌀 Caos Total (10)**, **🍺 Raiz & Boteco (10)** e **✍️ Deck da Galera**.
- **Acha o Poser:** 6 decks temáticos selecionáveis (`Pop & Net BR`, `Cult & Trends`, `Raiz & Boteco`, `Nichos Aleatórios`, `Profissões`, `Esportes`), filtro rápido `Pop & Shitpost`, toggle `1 / 2 Larpers` (5+ jogadores).
- **Nem a Pato!:** 7 categorias selecionáveis com fatos reais e curiosidades verificadas.
