# 🎭 LARPOU! — O Jogo do Larper

Party game PWA brasileiro para descobrir **com o que seus amigos estão larpando** — com **Sala Online em tempo real**, **QR Code de acesso rápido**, **Modo Escuro**, **4 modos de jogo** (incluindo **🦆 Nem a Pato!**) e **modo 1 Celular offline**!

> **Jogar agora:** https://ismaeldantas.github.io/larpou/

---

## 🎮 4 Modos de Jogo
1. **🎯 Descubra o LARP:** 1 jogador recebe uma persona secreta + dicas de atuação, jargões e missão bônus. A mesa interroga pra descobrir o que ele está larpando! Na Sala Online, os amigos digitam chutes e mandam **Plot Twists secretos ao vivo**.
2. **🦆 Nem a Pato! (LARPOU?):** **48 cartas de fatos reais com números!** Cada jogador sobe o palpite numérico tentando não exagerar (pode dobrar com `2× Dobrei!`). Achou que o amigo larpou? Aperte **`🦆 LARPOU!`**:
   - Era larp (palpite > resposta real): você ganha **`+1 pt`**!
   - Era verdade (palpite ≤ resposta real): você perde **`-1 pt`** e o autor ganha **`+1 pt`** (`+2 pts` se cravar na mosca!).
3. **🕵️ Acha o Poser:** Todos recebem o mesmo tema de especialista, menos 1 Larper que recebe só a categoria + dicas pra blefar até o fim.
4. **⚡ Relâmpago 30s:** Todo mundo vê o LARP! Sobreviva 30 segundos de perguntas absurdas sem rir nem gaguejar.

---

## ✨ Recursos v3
- **📱 QR Code instantâneo (SVG nativo):** botão **QR Code do Site** na home e QR Code grande direto no lobby da **Sala Online** (`?sala=XXXX`) — sempre em moldura branca escaneável mesmo no modo escuro!
- **🌙 Modo Escuro completo:** botão no topo com persistência (`localStorage`) e suporte a `prefers-color-scheme`.
- **🔄 Sincronização blindada:** conexões MQTT sobre WSS **redundantes em paralelo** (`broker.emqx.io` + `broker.hivemq.com`) + `BroadcastChannel`, fila até `SUBACK`, deduplicação de eco próprio, controle de revisão (`rev`), timers imunes a relógio desajustado, heartbeat de 4s do Host e atualização de tela **sem nunca apagar o que você está digitando**!

---

## 🃏 8 Baralhos Brasileiros (86 cartas) + 48 Fatos Nem a Pato + Deck da Galera
- **🍿 Pop & Fandom (12)**, **💀 Shitpost & Net BR (12)**, **🎯 Nichos Aleatórios (12)**, **💼 Faria Lima (10)**, **🎬 Cult & Esnobe (10)**, **🥂 Ostentação (10)**, **🌀 Caos Total (10)**, **🍺 Raiz & Boteco (10)** e **✍️ Deck da Galera**.
