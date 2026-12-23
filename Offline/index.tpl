<!DOCTYPE html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>НАША РАША • Оренбург</title>
<style>@@fonts@@
@@style@@</style>
</head>
<body>
<canvas id="scene"></canvas><div id="shade"></div>
<main id="ui"></main><div id="message" aria-live="polite"></div>
<input type="file" id="restore" accept="application/json,.json" hidden>
<noscript>Для запуска игры включи JavaScript.</noscript>
<script>
"use strict";
const db=@@catalog@@,cfg=@@rules@@,layout=@@layout@@,fallback=@@jpg@@;
const mesh='@@mesh@@',vshader=@@vert@@,fshader=@@frag@@;
const sunMap='@@sun@@',chaseMP3='@@music@@',streetMP3='@@street@@';
@@core@@
@@renderer@@
@@ui@@
@@district@@
@@app@@
</script></body></html>
