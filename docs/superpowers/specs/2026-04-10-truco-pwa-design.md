# Truco PWA — Design Spec

## Objetivo

App marcador de truco. PWA instalavel, 100% offline, sem backend, sem auth. Armazenamento local via IndexedDB. Interface pt-BR.

## Tech Stack

- Next.js 14+ (App Router)
- TypeScript strict
- Tailwind CSS puro
- idb (~1.2KB) para IndexedDB
- @ducanh2912/next-pwa para service worker

## Estrutura de Pastas

```
src/
  app/
    layout.tsx
    page.tsx
    nova-partida/page.tsx
    partida/[id]/page.tsx
    historico/page.tsx
    manifest.ts
    globals.css
  components/
    InstallGate.tsx
    ScoreBoard.tsx
    TeamScore.tsx
    PlayerInput.tsx
    TeamSuggestion.tsx
    MatchCard.tsx
    ThemeToggle.tsx
    Header.tsx
    VictoryModal.tsx
  hooks/
    useDB.ts
    usePlayers.ts
    useMatch.ts
    useMatches.ts
    useTeamSuggestions.ts
    useTheme.ts
    useInstallStatus.ts
    useFeedback.ts
  lib/
    db.ts
    types.ts
    constants.ts
    utils.ts
  public/
    icons/ (192, 512)
    sounds/point.mp3
```

Camadas: lib (puro) -> hooks (logica + estado) -> components (UI) -> app (paginas).

## Tipos TypeScript

```ts
interface Player {
  id?: number
  name: string // normalizado: trim + lowercase para busca, original para display
}

interface Team {
  player1: string
  player2: string
}

interface Match {
  id?: number
  teamA: Team
  teamB: Team
  scoreA: number
  scoreB: number
  winner: 'A' | 'B' | null // null = em andamento
  startedAt: string         // ISO
  finishedAt: string | null // ISO
}

interface TeamStats {
  key: string    // nomes normalizados ordenados, separados por "+"
  player1: string
  player2: string
  wins: number
  matches: number
}

type ThemeMode = 'light' | 'dark'
```

## IndexedDB Schema

Database: `truco-pwa`, version 1.

### Stores

**players**: keyPath `id` (autoIncrement), index `name` (unique)
**matches**: keyPath `id` (autoIncrement), index `winner`
**teamStats**: keyPath `key`

### Operacoes

- `addPlayer(name)` — insere se nao existe (normalizado)
- `getAllPlayers()` — para autocomplete
- `createMatch(teamA, teamB)` — cria com score 0/0, winner null, startedAt now
- `updateMatchScore(id, scoreA, scoreB)` — atualiza placar
- `finishMatch(id, winner)` — seta winner, finishedAt
- `getActiveMatch()` — retorna match com winner === null (so pode haver 1)
- `getFinishedMatches()` — historico, ordenado por finishedAt desc
- `updateTeamStats(team, won)` — incrementa matches e wins
- `getTeamStats(key)` — stats de uma dupla
- `getAllTeamStats()` — para sugestoes de duplas recorrentes

### Team Key

Gerar chave de dupla: normalizar nomes, ordenar alfabeticamente, juntar com "+".
Ex: "Ana" + "Carlos" -> "ana+carlos"

## Deteccao PWA (InstallGate)

### Detectar standalone

```ts
function isStandalone(): boolean {
  // iOS Safari
  if ('standalone' in navigator) return (navigator as any).standalone === true
  // Todos os outros
  return window.matchMedia('(display-mode: standalone)').matches
}
```

### Comportamento

- standalone = true -> renderiza app normal
- standalone = false -> tela de bloqueio com instrucoes

### Instrucoes por plataforma

**Android**: capturar `beforeinstallprompt`, mostrar botao "Instalar". Fallback: instrucoes manuais "Menu > Adicionar a tela inicial".

**iOS**: instrucoes manuais "Toque em Compartilhar > Adicionar a Tela de Inicio". Nao ha prompt automatico no iOS.

### Limitacoes documentadas

- iOS nao suporta `beforeinstallprompt`
- iOS Safari nao mostra prompt de instalacao automatico
- Alguns browsers (Firefox Android) tem suporte parcial
- `display-mode: standalone` e a forma mais confiavel cross-platform

## Telas

### Home (/)

- Botao grande "Nova Partida"
- Se existe partida em andamento, card com "Continuar Partida" e placar atual
- Link para historico
- ThemeToggle no header

### Nova Partida (/nova-partida)

- 4 inputs de nome (Dupla A: jogador 1 e 2, Dupla B: jogador 3 e 4)
- Autocomplete com nomes ja usados (filtro por digitacao)
- Secao de sugestoes de duplas recorrentes (baseado em teamStats, ordenado por matches desc)
- Ao selecionar dupla sugerida, preenche os 2 campos
- Validacao: 4 nomes preenchidos, todos distintos (normalizado)
- Botao "Iniciar Partida"

### Partida (/partida/[id])

- Layout inspirado na imagem de referencia, refinado
- Topo: nomes da Dupla A (esquerda) e Dupla B (direita)
- Centro: placar grande lado a lado
- Abaixo de cada placar: botoes +1 e -1
- Sub-info: vitorias acumuladas da dupla (do teamStats)
- Ao score atingir 12: modal de vitoria automatico
- Botao +1 desabilitado quando score = 12
- Botao -1 desabilitado quando score = 0

### Historico (/historico)

- Lista de partidas finalizadas, mais recente primeiro
- Cada card: data/hora, dupla A vs dupla B, placar final, indicacao do vencedor
- Estado vazio: mensagem amigavel

## Tema

- Classe `dark` no `<html>`
- Tailwind `darkMode: 'class'`
- Preferencia salva em localStorage (sincrono, evita flash)
- Default: segue `prefers-color-scheme` do sistema
- Toggle acessivel no header

## Feedback

- **Vibracao**: `navigator.vibrate(50)` ao marcar ponto. Verificar suporte antes.
- **Som**: Audio element, play `point.mp3` ao marcar ponto. Volume baixo. Graceful se falhar.
- **Animacao**: scale up breve no numero do placar ao mudar.

## PWA

- `@ducanh2912/next-pwa` gera service worker
- manifest.ts com: name, short_name, start_url, display: standalone, theme_color, background_color, icons
- Cache strategy: CacheFirst para assets estaticos
- Dados em IndexedDB = offline por natureza

## Regras de Negocio

- Score: 0 a 12, inteiro
- Nao pode ter score negativo
- Ao atingir 12, partida finaliza automaticamente
- So uma dupla pode vencer (a que chega em 12 primeiro)
- So pode haver 1 partida ativa por vez
- Nomes normalizados: trim, colapsar espacos multiplos
- Nomes sao case-insensitive para comparacao, case-preserving para display

## Dependencias

- next
- react, react-dom
- typescript
- tailwindcss, @tailwindcss/postcss
- idb
- @ducanh2912/next-pwa
