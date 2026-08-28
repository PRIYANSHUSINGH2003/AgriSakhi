# Demo scenarios

## 1. Irrigation

Question: `My wheat is flowering and the soil is dry. When should I irrigate?`

Expected behavior: irrigation decision card with an ET estimate, root-zone check, rain/waterlogging caution and confidence.

## 2. Market

Question: `What is the wheat mandi price in Uttar Pradesh?`

Expected behavior: dated local sample snapshot if the bundled data matches, with an explicit reminder that it is not a live farm-gate quote.

## 3. Plant health

Question: `My tomato leaves are yellow and have spots.`

Expected behavior: conservative plant-health triage and request for an image/field context; no fabricated disease name or chemical dose.

## 4. Scheme

Question: `Which scheme can I check in Punjab?`

Expected behavior: scheme navigator cards with current-rule verification instructions.

## 5. Offline

Open the app after first load, disconnect the network, and ask a common irrigation/market/disease question. The PWA shell should remain available and the client-side fallback should return a clearly marked offline response.
