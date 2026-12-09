# Há Peixe na Linha? Guia de surfcasting e pesca de costa

Site estático, de uma página, com:

- as 17 espécies (foto, desenho, medida mínima e ficha completa);
- uma chave para distinguir os sargos;
- 27 pesqueiros da Costa da Caparica à Ericeira, num mapa (Leaflet + OpenStreetMap);
- marés, coeficiente e melhores dias calculados para qualquer data (Lisboa/estuário e costa);
- condições do mar ao vivo (ondulação, vento, temperatura da água) via Open-Meteo;
- calendário por espécie (só meses indicados nas fontes);
- iscos, material, anzóis e 6 nós passo a passo (4 desenhos cada);
- as leis da pesca lúdica.

## Publicar no GitHub Pages

1. Cria um repositório e carrega o conteúdo desta pasta: `index.html`, `dc-mini.js` e as pastas `assets/` e `vendor/`.
2. Vai a **Settings › Pages**. Em **Source** escolhe *Deploy from a branch*, depois `main` e `/ (root)`.
3. O site fica em `https://<utilizador>.github.io/<repositório>/`.

Não precisa de build. `dc-mini.js` é um runtime pequeno (sem dependências) que desenha a página a partir do template em `index.html`.

## Fontes dos dados

- **Guia "Há Peixe na Linha?"** (dezembro 2026), com as fontes nele indicadas: IPMA, FishBase, Wikipédia, pesca-pt.com, apesca.pt, katembe.com.pt, entre outras.
- **Medidas mínimas:** DGRM, tabela de espécies (peixes).
- **Sargos** bicudo, veado, alcorraz e do-senegal: IPMA (ficha "Sargos", 2022), Wikipédia e FishBase.
- **Capturas:** DGRM, relatório 9 (Grande Lisboa).
- **Marés:** cálculo harmónico com as constantes do marégrafo de Cascais (TICON, Piccioni et al. 2018, CC BY 4.0), calibrado com a Tabela de Marés 2026 do Instituto Hidrográfico (vol. I) para Cascais e Lisboa, e correções oficiais de porto secundário (Ericeira, Paço de Arcos, Pedrouços, Trafaria, Cabo Ruivo). Validação contra os 1411 extremos oficiais de 2026: Cascais, 95 % a menos de 4 min (máx. 8); Lisboa, 95 % a menos de 6 min (máx. 12). São previsões para pesca, não para navegação.
- **Sol:** algoritmo da NOAA. **Lua:** fase calculada pela elongação.
- **Condições do mar:** Open-Meteo (Marine e Forecast API), CC BY 4.0, uso não comercial.
- **Pesqueiros novos (20):** registos de utilizadores do pesca-pt.com, com o número de cada registo na página. **AMP das Avencas e praias balneares:** Edital n.º 5/2021 da Capitania do Porto de Cascais (pontos 44 e 57.e) e RCM n.º 64/2016.
- **Parque Natural Sintra-Cascais:** DGRM, Relatório 4, p. 37.
- **Nós:** animações em animatedknots.com e fotos no Wikimedia Commons (links externos).
- **Mapa:** Leaflet 1.9.4 (BSD-2, em `vendor/leaflet`), mosaicos © colaboradores do OpenStreetMap.
- **Leis:** FAQ Pesca Lúdica 2026 da DGRM e Portaria n.º 330/2026/1.

## Créditos das imagens

- **Fotografias das espécies:** Wikimedia Commons, recortadas. O autor e a licença (CC BY, CC BY-SA ou domínio público) aparecem em cada ficha, com link para o ficheiro original. As imagens CC BY-SA mantêm essa licença.
- **Fotografias de ambiente** (`hero_surfcasting.webp`, `praia_lancamento.webp`): Pixabay. A do hero está espelhada.
- **Desenhos e esquemas:** guia "Há Peixe na Linha?". O perfil da praia foi redesenhado a partir do guia. Os desenhos passo a passo dos nós (`assets/nos/`) foram feitos para este site a partir dos passos escritos.

Resumo informativo: não substitui a lei nem os editais da Capitania do Porto de Lisboa.
