# 🎭 LARPOU! — O Jogo do Larper

Party game PWA brasileiro para descobrir **com o que seus amigos estão larpando** — com **Sala Online em tempo real** (cada um no seu celular, sem login e sem servidor pago) e **modo 1 Celular offline**!

> **Jogar agora:** https://ismaeldantas.github.io/larpou/

---

## 🎮 3 Modos de Jogo
1. **🎯 Descubra o LARP:** 1 jogador recebe uma persona secreta + dicas de atuação, jargões e missão bônus. A mesa interroga pra descobrir o que ele está larpando! Na Sala Online, os amigos podem **digitar chutes** e **mandar Plot Twists secretos ao vivo** direto pro celular do Larper!
2. **🕵️ Acha o Poser:** Todos recebem o mesmo tema de especialista, menos 1 Larper que recebe só a categoria + dicas de sobrevivência pra blefar até o fim.
3. **⚡ Relâmpago 30s:** Todo mundo vê o LARP! Sobreviva 30 segundos de perguntas absurdas sem rir nem gaguejar antes que alguém aperte o botão vermelho.

---

## 🃏 8 Baralhos Brasileiros (86 cartas) + Deck da Galera
- **🍿 Pop & Fandom (12)** — Stan de diva pop, comentarista de BBB, crítico do X, K-pop, Letterboxd, F1, Labubu, Marvel e Oscar.
- **💀 Shitpost & Net BR (12)** — Farmar aura, r/farialimabets, homem performático do matcha, falso cria, bebê reborn, novela das frutas, sigma, bolha da resenha, 6-7, morango do amor e NPC.
- **🎯 Nichos Aleatórios (12)** — Sommelier de água da torneira, teclado mecânico, linguagem corporal, árbitro de bocha, suculentas, historiador de Age of Empires, testador de colchão e adestrador de pombo.
- **💼 Faria Lima & LinkedIn (10)** — Cripto, coach das 11h, herdeiro self-made, fake networking na porta do banco e mais.
- **🎬 Cult & Esnobe (10)** — Cinéfilo de resumo, vinil sem toca-discos, barista esnobe, poliglota de café e fotógrafo analógico.
- **🥂 Ostentação & Subceleb (10)** — "Morava na Europa" (4 dias em Lisboa), amigo de famosos sem foto, ex-reality e beach tennis.
- **🌀 Caos Total & Absurdo (10)** — Viajante do tempo, gato humano, vampiro, alienígena, robô com 8% de bateria e pombos-drones.
- **🍺 Raiz & Boteco (10)** — Técnico de sofá, churrasqueiro fiscal, tio do zap, mestre do truco e síndico eterno.
- **✍️ Deck da Galera** — Crie suas próprias cartas com piadas internas (salvo no `localStorage`).

---

## 🌐 Como funciona a Sala Online (Zero Backend)
Funciona 100% estático no GitHub Pages usando **MQTT 3.1.1 sobre Secure WebSockets (`wss://`)** (`mqtt-room.js`) com failover automático entre brokers públicos (`broker.emqx.io` / `broker.hivemq.com`) e ponte local `BroadcastChannel` para abas no mesmo navegador.

- **Sem login e sem vazar segredos:** a carta secreta do Larper e os papéis do modo *Acha o Poser* vão **exclusivamente** pelo canal privado `.../priv/<playerId>` do jogador sorteado.
- **Link de convite:** basta copiar o link `?sala=XXXX` ou mandar direto no WhatsApp.

---

## 📲 Instalar como App (PWA)
- **iPhone (Safari):** Compartilhar → *Adicionar à Tela de Início*
- **Android (Chrome):** Menu (⋮) → *Instalar app*
