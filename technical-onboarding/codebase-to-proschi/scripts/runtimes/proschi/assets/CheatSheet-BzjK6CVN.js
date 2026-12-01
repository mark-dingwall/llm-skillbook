import{i as e}from"./rolldown-runtime-COiEfhsA.js";import{On as t,_n as n}from"./UseCasePlayback-CCNef_FD.js";import{n as r,r as i}from"./createLucideIcon-BNeA9cPo.js";import{t as a}from"./react-dom-BweS-Cq7.js";import{t as o}from"./highlight-BPOxgxq-.js";import{n as s,r as c,t as l}from"./links-CnJxGkry.js";var u=e(i(),1),d=a(),f=[{arrow:`->`,meaning:`request`},{arrow:`-->`,meaning:`response`},{arrow:`->>`,meaning:`fire and forget`},{arrow:`-x`,meaning:`failed call`}],p=[{id:`nodes`,title:`Nodes`,note:'`id "Name" [Tech] @team x<replicas>`, parts in any order. `[Tech]` is one of about 210 catalog techs, aliases too (`[S3]`, `[Postgres]`). Undeclared ids become plain nodes.',ref:`nodes/#declare-a-node`,code:`title "Shop" "Sells things online"

user "User"       [Actor]
api  "Orders API" [REST API]   @orders x2
db   "Orders DB"  [PostgreSQL]`},{id:`groups`,title:`Groups`,note:`A box around nodes: a VPC, a team, a zone.`,ref:`nodes/#frame-nodes-with-a-group`,code:`group vpc "VPC" {
  cache "Cache" [Redis]
}`},{id:`connections`,title:`Connections`,note:"`from -> to : label`. Use case steps follow these edges.",ref:`nodes/#connect-two-nodes`,code:`user -> api   : HTTPS
api  -> cache : GET
api  -> db    : SQL`},{id:`usecases`,title:`Use cases`,note:"Steps play in order. `METHOD /path`, then a JSON body; a response starts with its status. `par { … }` runs steps in parallel.",ref:`use-cases/`,code:`usecase "Place order" {
  user -> api : POST /orders json {"sku": "A1"}
  par {
    api -> db     : INSERT order
    api ->> cache : SET order
  }
  api --> user : 201 {"id": 42}
}`},{id:`scenarios`,title:`Scenarios`,note:"Each `alt` branch is a scenario tab: the happy path and the failures side by side.",ref:`scenarios/`,code:`usecase "Get order" {
  user -> api : GET /orders/{id}
  alt "Cache hit" when "seen recently" {
    api -> cache : GET order
    api --> user : 200
  } alt "Cache miss" {
    api -> cache : GET order
    api -> db    : SELECT order
    api --> user : 200
  } alt "DB down" {
    api -> cache : GET order
    api -x db    : SELECT order
    api --> user : 503
  }
}`},{id:`hld`,title:`Traffic and requirements`,note:"The simulation loads the design with this traffic and checks every requirement (the Results tab). `capacity` overrides a node's numbers, e.g. how long a failed call to it takes.",ref:`hld/`,code:`traffic {
  "Get order"   2k rps mix "Cache hit" 90%, "Cache miss" 10%
  "Place order" 50 rps
}

requirements {
  p99 "Get order" < 100ms
  availability >= 99.9%
  durable "Place order"
  cost <= 2000 usd/month
}

capacity {
  db timeout 250ms
}`},{id:`tests`,title:`Tests`,note:`Assertions about how the flows work.`,ref:`tests/#tests`,code:`test "Reads try the cache first" {
  "Get order" calls any cache before any database
  "Place order" writes any database before responding
  no path from user to any database
}`}],m=r(),h={keyword:`text-purple-700 dark:text-purple-300`,string:`text-red-800 dark:text-red-200`,tech:`text-green-700 dark:text-green-300`,team:`text-pop-blue`,arrow:`font-semibold text-ink`,comment:`text-muted`,status:`text-amber-700 dark:text-amber-300`,number:`text-amber-700 dark:text-amber-300`};function g({code:e}){return(0,m.jsx)(`pre`,{className:`overflow-x-auto rounded-md border border-ink/15 bg-paper px-3 py-2 font-mono text-xs leading-relaxed text-ink`,children:(0,m.jsx)(`code`,{children:o(e.split(`
`)).map((e,t)=>(0,m.jsxs)(u.Fragment,{children:[t>0&&`
`,e.map((e,t)=>e.cls?(0,m.jsx)(`span`,{className:h[e.cls],children:e.text},t):e.text)]},t))})})}function _({text:e}){return e.split(/(`[^`]+`)/).map((e,t)=>e.startsWith("`")?(0,m.jsx)(`code`,{className:`rounded-sm bg-ink/5 px-1 font-mono text-[0.75rem] text-ink`,children:e.slice(1,-1)},t):e)}function v({onClose:e}){let r=(0,u.useId)(),i=(0,u.useRef)(null),a=(0,u.useRef)(e);return(0,u.useEffect)(()=>{a.current=e}),(0,u.useEffect)(()=>{i.current?.focus({preventScroll:!0});let e=e=>{e.key===`Escape`&&!e.defaultPrevented&&a.current()};return document.addEventListener(`keydown`,e),()=>document.removeEventListener(`keydown`,e)},[]),(0,d.createPortal)((0,m.jsxs)(`section`,{role:`dialog`,"aria-modal":`false`,"aria-labelledby":r,className:`fixed z-40 inset-x-0 bottom-0 max-h-[78dvh] rounded-t-2xl md:inset-x-auto md:bottom-auto md:right-3 md:top-14 md:max-h-[calc(100dvh-4.5rem)] md:w-[26rem] md:rounded-xl flex flex-col border border-ink/15 bg-surface shadow-2xl`,children:[(0,m.jsxs)(`div`,{className:`flex items-center gap-2 border-b border-ink/15 px-4 py-2.5`,children:[(0,m.jsx)(`h2`,{id:r,className:`text-base font-semibold text-ink`,children:`Syntax cheat-sheet`}),(0,m.jsx)(`button`,{ref:i,type:`button`,onClick:e,"aria-label":`Close cheat-sheet`,className:`ml-auto rounded-md p-1.5 text-muted hover:bg-ink/10 hover:text-ink`,children:(0,m.jsx)(n,{size:16})})]}),(0,m.jsxs)(`div`,{className:`flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-4 text-sm text-ink/75`,children:[(0,m.jsxs)(`div`,{children:[(0,m.jsx)(`h3`,{className:`font-medium text-ink`,children:`Arrows in use cases`}),(0,m.jsx)(`dl`,{className:`mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1`,children:f.map(({arrow:e,meaning:t})=>(0,m.jsxs)(u.Fragment,{children:[(0,m.jsx)(`dt`,{children:(0,m.jsx)(`code`,{className:`font-mono text-xs font-semibold text-ink`,children:`a ${e} b`})}),(0,m.jsx)(`dd`,{children:t})]},e))})]}),p.map(e=>(0,m.jsxs)(`div`,{className:`space-y-1.5`,children:[(0,m.jsxs)(`h3`,{className:`flex items-baseline gap-2 font-medium text-ink`,children:[e.title,(0,m.jsx)(`a`,{href:`${l}${e.ref}`,target:`_blank`,rel:`noopener noreferrer`,className:`text-xs font-normal text-pop-blue hover:underline`,"aria-label":`${e.title} in the language reference`,children:`reference`})]}),(0,m.jsx)(`p`,{className:`text-xs leading-relaxed`,children:(0,m.jsx)(_,{text:e.note})}),(0,m.jsx)(g,{code:e.code})]},e.id)),(0,m.jsxs)(`p`,{className:`text-xs leading-relaxed`,children:[(0,m.jsx)(`code`,{className:`font-mono`,children:`# comments`}),` go anywhere. Also: `,(0,m.jsx)(`code`,{className:`font-mono`,children:`import "file.proschi"`}),`,`,` `,(0,m.jsx)(`code`,{className:`font-mono`,children:`capacity`}),`, `,(0,m.jsx)(`code`,{className:`font-mono`,children:`entity`}),` and `,(0,m.jsx)(`code`,{className:`font-mono`,children:`decision`}),` `,`blocks.`]}),(0,m.jsxs)(`div`,{className:`flex flex-wrap gap-x-4 gap-y-1 border-t border-ink/10 pt-3 text-sm`,children:[(0,m.jsxs)(`a`,{href:s,target:`_blank`,rel:`noopener noreferrer`,className:`inline-flex items-center gap-1 text-pop-blue hover:underline`,children:[`Language reference `,(0,m.jsx)(t,{size:12})]}),(0,m.jsx)(`a`,{href:c,className:`text-pop-blue hover:underline`,children:`How the simulation works`})]})]})]}),document.body)}export{v as default};