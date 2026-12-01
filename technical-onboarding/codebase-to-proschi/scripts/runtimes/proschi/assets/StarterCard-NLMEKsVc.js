import{n as e,t}from"./createLucideIcon-BNeA9cPo.js";import{t as n}from"./file-code-CzKohjWE.js";import{ht as r}from"./app-De4yA7ex.js";var i={name:`graduation-cap`,size:24,node:[[`path`,{d:`M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z`,key:`j76jl0`}],[`path`,{d:`M22 10v6`,key:`1lu8f3`}],[`path`,{d:`M6 12.5V16a6 3 0 0 0 12 0v-3.5`,key:`1r8lef`}]]};i.node;var a=t(i),o=`title "My system"

# A Proschi document is plain text: nodes, connections and use cases.
# Help (?) > Syntax cheat-sheet has the rest. Delete these comments any time.

# Nodes: id "Name" [Tech] @team x<replicas>
user "User"     [Actor]
api  "API"      [REST API]
db   "Database" [PostgreSQL]

# Connections: from -> to : label
user -> api : HTTPS
api  -> db  : SQL

# Use cases play step by step (press Play):
# -> request, --> response, ->> fire and forget, -x failed call
usecase "Sign up" {
  user -> api  : POST /users json {"email": "ada@example.com"}
  api  -> db   : INSERT user
  api --> user : 201 {"id": 1}
}

# Next: alt "…" { } scenarios, then traffic { }, requirements { } and
# test "…" { } blocks bring the Results tab to life.
`,s=e(),c=`group flex w-full items-start gap-3 rounded-sm border-bw-1 border-ink bg-paper p-3 text-left hover:bg-pop-yellow/25 hover:shadow-brutal-sm hover:-translate-x-px hover:-translate-y-px focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pop-blue motion-safe:transition`;function l({onTemplate:e,onExamples:t}){return(0,s.jsxs)(`section`,{"aria-labelledby":`starter-title`,className:`pointer-events-auto w-full max-w-md rounded-brutal border-bw-2 border-ink bg-surface p-4 shadow-brutal-md`,children:[(0,s.jsx)(`h2`,{id:`starter-title`,className:`font-display text-xl font-extrabold tracking-[-0.02em] text-ink`,children:`Start a diagram`}),(0,s.jsxs)(`p`,{className:`mt-0.5 text-sm text-muted`,children:[`Drag a component here from Add component or describe it in code, e.g. `,(0,s.jsx)(`code`,{className:`rounded-sm bg-ink/5 px-1`,children:`api -> db`}),`. Or pick a start:`]}),(0,s.jsxs)(`div`,{className:`mt-3 space-y-2`,children:[(0,s.jsxs)(`button`,{type:`button`,onClick:()=>e(o),className:c,children:[(0,s.jsx)(n,{size:20,className:`mt-0.5 shrink-0 text-pop-blue`}),(0,s.jsxs)(`span`,{children:[(0,s.jsx)(`span`,{className:`block text-sm font-medium text-ink`,children:`Template with a cheat-sheet`}),(0,s.jsx)(`span`,{className:`block text-xs text-muted`,children:`A tiny working system, with the syntax explained in comments.`})]})]}),(0,s.jsxs)(`button`,{type:`button`,onClick:t,className:c,children:[(0,s.jsx)(r,{size:20,className:`mt-0.5 shrink-0 text-pop-blue`}),(0,s.jsxs)(`span`,{children:[(0,s.jsx)(`span`,{className:`block text-sm font-medium text-ink`,children:`Start from an example`}),(0,s.jsx)(`span`,{className:`block text-xs text-muted`,children:`E-commerce, serverless, login, events, a full HLD…`})]})]}),(0,s.jsxs)(`a`,{href:`../practice/`,className:c,children:[(0,s.jsx)(a,{size:20,className:`mt-0.5 shrink-0 text-pop-blue`}),(0,s.jsxs)(`span`,{children:[(0,s.jsx)(`span`,{className:`block text-sm font-medium text-ink`,children:`Practice system design`}),(0,s.jsx)(`span`,{className:`block text-xs text-muted`,children:`Problems with tests that check whether your design scales.`})]})]})]})]})}export{l as default};