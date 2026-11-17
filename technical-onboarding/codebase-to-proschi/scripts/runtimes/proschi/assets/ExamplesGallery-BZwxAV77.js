import{i as e}from"./rolldown-runtime-COiEfhsA.js";import{An as t,_n as n,dn as r,yn as i}from"./UseCasePlayback-CCNef_FD.js";import{n as a,r as o}from"./createLucideIcon-BNeA9cPo.js";import{c as s,i as c}from"./kinds-BcOlmgM3.js";import{r as l}from"./parser-D25h8xTn.js";import{u}from"./imports-iu0uZJPS.js";import{I as d,J as f,V as p,Z as m,at as h,q as g}from"./app-DfMQaCk5.js";var _=e(o(),1),v=[{id:`hello-proschi`,title:`Hello, Proschi`,summary:`Your first design, step by step - nodes, connections, a use case, traffic, requirements and a spare.`,difficulty:`easy`,tags:[`basics`,`proschi`,`availability`],order:1},{id:`shopping-cart`,title:`Always-writable Shopping Cart`,summary:`Amazon's Dynamo cart: never reject an add; merge versions on read.`,difficulty:`easy`,tags:[`availability`,`consistency`,`replication`,`real-world`],company:`Amazon`},{id:`pastebin`,title:`Pastebin`,summary:`Object storage for bodies, a CDN for hot reads.`,difficulty:`easy`,tags:[`object-storage`,`cdn`,`read-heavy`]},{id:`rate-limiter`,title:`Rate Limiter`,summary:`Reject over-limit callers before they reach the service.`,difficulty:`easy`,tags:[`caching`,`edge`,`protection`]},{id:`snowflake-ids`,title:`Snowflake IDs`,summary:`Unique, time-ordered ids at 20k a second with no central counter.`,difficulty:`easy`,tags:[`id-generation`,`coordination`,`availability`,`real-world`],company:`Twitter`},{id:`url-shortener`,title:`URL Shortener`,summary:`Cache-first redirects that survive losing any single machine.`,difficulty:`easy`,tags:[`caching`,`read-heavy`,`durability`]},{id:`ad-click-aggregator`,title:`Ad Click Aggregator`,summary:`Uber Eats ads: Kafka, one-minute Flink windows committed at each checkpoint, Pinot.`,difficulty:`medium`,tags:[`streaming`,`aggregation`,`exactly-once`,`olap`,`real-world`],company:`Uber`},{id:`api-gateway`,title:`API Gateway`,summary:`Uber's Edge Gateway: a stateless pool that authenticates and routes every app call, with sessions cached.`,difficulty:`medium`,tags:[`api-gateway`,`caching`,`authentication`,`availability`,`real-world`],company:`Uber`},{id:`chat`,title:`Chat`,summary:`Store before the ack, then deliver over pub/sub or push.`,difficulty:`medium`,tags:[`websocket`,`pub-sub`,`durability`,`presence`]},{id:`config-push`,title:`Config Distribution`,summary:`Cloudflare's Quicksilver: config written once, sent down a tree, read locally on each edge server.`,difficulty:`medium`,tags:[`replication`,`fan-out`,`read-heavy`,`availability`,`real-world`],company:`Cloudflare`},{id:`distributed-cron`,title:`Distributed Cron`,summary:`Slack's cron: a leader-elected scheduler that only enqueues, a worker pool and a table of runs.`,difficulty:`medium`,tags:[`scheduling`,`queues`,`availability`,`leader-election`,`real-world`],company:`Slack`},{id:`job-queue`,title:`Durable Job Queue`,summary:`Slack's job queue: Kafka in front of Redis, so a full Redis loses nothing.`,difficulty:`medium`,tags:[`queues`,`durability`,`availability`,`migration`,`real-world`],company:`Slack`},{id:`media-processing`,title:`File Previews and Thumbnails`,summary:`Dropbox's Riviera: render each output once, in the background, and serve it from a CDN.`,difficulty:`medium`,tags:[`queues`,`async`,`cdn`,`object-storage`,`read-heavy`,`real-world`],company:`Dropbox`},{id:`file-storage`,title:`File Storage`,summary:`Pre-signed uploads: the API never touches the bytes.`,difficulty:`medium`,tags:[`storage`,`cdn`,`egress`,`async`]},{id:`news-feed`,title:`News Feed`,summary:`Fan out on write through a queue into feed caches.`,difficulty:`medium`,tags:[`fan-out`,`queues`,`caching`,`read-heavy`]},{id:`notification-fanout`,title:`Notification Fan-out`,summary:`Queue it, check preferences, fail over between providers.`,difficulty:`medium`,tags:[`queues`,`async`,`external-providers`,`failover`]},{id:`notion-sharding`,title:`Notion Sharding`,summary:`Notion's Postgres: 480 logical shards by workspace on 32 databases, behind PgBouncer.`,difficulty:`medium`,tags:[`sharding`,`write-heavy`,`real-world`],company:`Notion`},{id:`load-shedding`,title:`Prioritized Load Shedding`,summary:`Netflix's Zuul gateway: rank every request and shed logs before playback when a spike hits.`,difficulty:`medium`,tags:[`load-shedding`,`resilience`,`api-gateway`,`availability`,`real-world`],company:`Netflix`},{id:`push-gateway`,title:`Push Gateway`,summary:`Netflix's Zuul Push: persistent connections, a registry, and Kafka in between.`,difficulty:`medium`,tags:[`websocket`,`queues`,`routing`,`real-world`],company:`Netflix`},{id:`read-replicas`,title:`Read Replicas`,summary:`Shopify's MySQL: reads spread over replicas behind ProxySQL, writes and fresh reads on the primary.`,difficulty:`medium`,tags:[`replication`,`read-heavy`,`real-world`],company:`Shopify`},{id:`github-repo-replication`,title:`Replicated Git Storage`,summary:`GitHub's Spokes: three replicas per repository, quorum pushes, reads from any in-sync copy.`,difficulty:`medium`,tags:[`replication`,`consistency`,`availability`,`read-heavy`,`real-world`],company:`GitHub`},{id:`ride-matching`,title:`Ride Matching`,summary:`100k location updates per second into a geo store, not a database.`,difficulty:`medium`,tags:[`geo`,`caching`,`write-heavy`,`resilience`]},{id:`search-autocomplete`,title:`Search Autocomplete`,summary:`Precomputed suggestions at the edge, rebuilt asynchronously.`,difficulty:`medium`,tags:[`caching`,`cdn`,`read-heavy`,`batch`]},{id:`search-indexing`,title:`Search Indexing`,summary:`DoorDash's search, fed through Kafka so edits reach the index fast and searches never wait on writes.`,difficulty:`medium`,tags:[`search`,`streaming`,`queues`,`async`,`replication`,`real-world`],company:`DoorDash`},{id:`cdn-tiered-cache`,title:`Tiered CDN Cache`,summary:`Cloudflare's Tiered Cache: edge misses fill from an upper tier, not the origin.`,difficulty:`medium`,tags:[`caching`,`cdn`,`availability`,`real-world`],company:`Cloudflare`},{id:`trending-topics`,title:`Trending Topics`,summary:`Twitter's trends: count tweets in the stream, rank ahead of time, serve from a cache.`,difficulty:`medium`,tags:[`streaming`,`queues`,`caching`,`top-k`,`real-world`],company:`Twitter`},{id:`view-counting`,title:`View Counting`,summary:`Reddit's view counter: Kafka, a filter, and HyperLogLogs in Redis.`,difficulty:`medium`,tags:[`streaming`,`queues`,`probabilistic`,`caching`,`real-world`],company:`Reddit`},{id:`web-crawler`,title:`Web Crawler`,summary:`A polite crawler with a durable frontier, per-host rate limits and a Bloom filter for seen URLs.`,difficulty:`medium`,tags:[`queues`,`rate-limiting`,`probabilistic`,`external-api`,`object-storage`,`durability`]},{id:`collaborative-docs`,title:`Collaborative Docs`,summary:`Google Docs-style editing, one sequencer per document, a log written before the ack, pub/sub fan-out.`,difficulty:`hard`,tags:[`websocket`,`pub-sub`,`presence`,`consistency`,`durability`]},{id:`discord-messages`,title:`Discord Messages`,summary:`Discord's message store: Rust data services that coalesce reads in front of a hot ScyllaDB partition.`,difficulty:`hard`,tags:[`hot-partitions`,`request-coalescing`,`sharding`,`read-heavy`,`real-world`],company:`Discord`},{id:`distributed-kv`,title:`Distributed Key-Value Store`,summary:`Dynamo-style quorums on a consistent-hashing ring that keep writing when a node dies.`,difficulty:`hard`,tags:[`replication`,`sharding`,`consistency`,`availability`,`write-heavy`]},{id:`recommendations`,title:`Explore Recommendations`,summary:`Instagram Explore's ranking funnel: 500 candidates, then ever heavier models rank ever fewer.`,difficulty:`hard`,tags:[`ranking`,`machine-learning`,`caching`,`read-heavy`,`estimation`,`real-world`],company:`Meta`},{id:`flash-sale`,title:`Flash Sale`,summary:`Shopify's flash sales: cache at the edge, throttle checkout, never oversell.`,difficulty:`hard`,tags:[`rate-limiting`,`caching`,`consistency`,`spiky-traffic`,`real-world`],company:`Shopify`},{id:`metrics-ingest`,title:`Metrics Ingest`,summary:`Uber's M3: aggregate before storage, quorum writes to a replicated time series store.`,difficulty:`hard`,tags:[`streaming`,`aggregation`,`replication`,`sharding`,`write-heavy`,`real-world`],company:`Uber`},{id:`multi-region-active-active`,title:`Multi-Region Active-Active`,summary:`Netflix's two US regions both serve, replicate asynchronously, and either can carry everyone.`,difficulty:`hard`,tags:[`availability`,`replication`,`real-world`],company:`Netflix`},{id:`nearby-search`,title:`Nearby Search`,summary:`Tinder's geosharded search: S2 cells grouped by load, so a search reads only the few geoshards near it.`,difficulty:`hard`,tags:[`geo`,`sharding`,`search`,`hot-partitions`,`real-world`],company:`Tinder`},{id:`payments`,title:`Payments with Idempotency`,summary:`Write the intent before the charge; replays never charge twice.`,difficulty:`hard`,tags:[`idempotency`,`consistency`,`queues`,`external-api`,`durability`]},{id:`social-graph-cache`,title:`Social Graph Cache`,summary:`Facebook's TAO: follower and leader cache tiers over sharded MySQL.`,difficulty:`hard`,tags:[`caching`,`consistency`,`sharding`,`read-heavy`,`real-world`],company:`Meta`},{id:`ticket-booking`,title:`Ticket Booking without Double-Booking`,summary:`The database decides holds; the cache only shows seat maps.`,difficulty:`hard`,tags:[`consistency`,`concurrency`,`caching`,`sharding`,`external-api`]},{id:`video-streaming`,title:`Video Upload and Streaming`,summary:`Asynchronous transcoding and a CDN in front of storage.`,difficulty:`hard`,tags:[`cdn`,`object-storage`,`queues`,`async`,`bandwidth`,`cost`]}],y=`drone-startup.proschi`,b=`title "Frontend" "The shop the customers use"
direction right

shopper "Customer" [Browser]
cdn "CDN" [CloudFront]
web "Web App" [Node.js] x6
bff "Shop BFF" [Node.js] x6
cache "Catalog Cache" [Redis] x2
catalog "Catalog" [Microservice] x4

shopper -> cdn
cdn -> web
web -> bff
bff -> cache
bff -> catalog

usecase "Open shop" {
  shopper -> cdn : GET /
  cdn -> web : render
  web -> bff : GET /catalog
  bff -> cache : GET catalog
  bff --> web : 200
  web --> cdn : HTML
  cdn --> shopper : 200
}

traffic {
  "Open shop" 1k rps
}

requirements {
  p99 "Open shop" < 400ms
}
`,x=`title "Order Processing" "Takes and tracks orders"
direction right

caller "Callers" [Actor]
gateway "Orders API" [AWS API Gateway] x2
api "Order Service" [REST API] x3
db "Orders DB" [PostgreSQL] x2
events "Order Events" [Kafka] x3
worker "Fulfilment Worker" [Microservice] x2

caller -> gateway
gateway -> api
api -> db
api -> events
events -> worker

usecase "Place order" {
  caller -> gateway : POST /orders
  gateway -> api : POST /orders
  api -> db : INSERT order
  api ->> events : PUBLISH OrderPlaced
  api --> gateway : 201
}

traffic {
  "Place order" 300 rps
}

capacity {
  db 1.5k rps
}

requirements {
  p99 "Place order" < 150ms
  availability "Place order" >= 99.9%
}
`,S=`title "Warehouse" "Stock and picking"
direction right

caller "Callers" [Actor]
stock "Stock Service" [Go] x3
db "Stock DB" [PostgreSQL] x2
cache "Stock Cache" [Redis]

caller -> stock
stock -> cache
stock -> db

usecase "Reserve stock" {
  caller -> stock : POST /reservations
  stock -> cache : GET sku
  stock -> db : UPDATE stock
  stock --> caller : 200
}

traffic {
  "Reserve stock" 200 rps
}

requirements {
  p99 "Reserve stock" < 200ms
}
`,C=`title "Feed" "Tells customers where their drone is"
direction right

caller "Callers" [Actor]
ingest "Event Ingest" [Microservice] x4
stream "Event Stream" [Kafka]
push "Push Sender" [Microservice] x2

caller -> ingest
ingest -> stream
stream -> push

usecase "Publish event" {
  caller -> ingest : POST /events
  ingest ->> stream : PUBLISH event
}

traffic {
  "Publish event" 500 rps
}
`;function w(e=100){return`title "Drone startup" "Teams and what they promise each other"

shopper "Customer" [Browser]

system frontend "Frontend" @Frontend {
  from "teams/frontend.proschi"
  expose web "Shop" -> "Open shop"
}

system orders "Order Processing" @Orders {
  from "teams/orders.proschi"
  expose api "Orders API" -> "Place order"
}

system warehouse "Warehouse" @Warehouse {
  from "teams/warehouse.proschi"
  expose stock "Stock API" -> "Reserve stock"
}

system feed "Feed" @Feed {
  from "teams/feed.proschi"
  expose events "Events" -> "Publish event"
}

system payments "Payments" @Payments {
  expose charge "Charge"
  capacity { 5k rps p99 120ms availability 99.95% }
}

shopper -> frontend.web : HTTPS
frontend -> orders.api : place order
orders -> warehouse.stock : reserve
orders -> payments.charge : charge
orders -> feed.events : order placed

usecase "Buy drone" {
  shopper -> frontend.web : GET /
  frontend -> orders.api : POST /orders
  orders -> warehouse.stock : reserve
  orders -> payments.charge : charge
  orders ->> feed.events : order placed
  orders --> frontend : 201
  frontend --> shopper : 200
}

traffic {
  "Buy drone" ${e} rps
}

requirements {
  p99 "Buy drone" < 800ms
}
`}var T={"teams/frontend.proschi":b,"teams/orders.proschi":x,"teams/warehouse.proschi":S,"teams/feed.proschi":C},E={cache:`cache`,queue:`queue`,broker:`broker`,cdn:`CDN`,loadbalancer:`load balancing`,gateway:`API gateway`,search:`search`,analytics:`analytics`,storage:`object storage`,function:`serverless`,external:`external API`},D=[`cache`,`CDN`,`queue`,`broker`,`fan-out`,`sharding`,`replication`,`rate limiting`,`load balancing`,`API gateway`,`search`,`analytics`,`object storage`,`serverless`,`external API`,`async`,`error paths`,`HLD`];function O(e){let t=new Set,n=new Map(e.nodes.map(e=>[e.id,s(e)]));for(let e of n.values()){let n=E[e];n&&t.add(n)}let r=[...e.nodes.flatMap(e=>[e.id,e.name,e.description??``]),...e.edges.map(e=>e.label??``)].join(` `),i=e.useCases.flatMap(e=>e.scenarios.flatMap(e=>e.steps));return(e.capacity?.some(e=>(e.shards??1)>1)||/shard|partition/i.test(r))&&t.add(`sharding`),(e.nodes.some(e=>(e.replicas??1)>1&&c(n.get(e.id)??`other`))||/replica|follower|standby/i.test(r))&&t.add(`replication`),(/rate.?limit|throttl|token.?bucket/i.test(r)||i.some(e=>e.statusCode===429))&&t.add(`rate limiting`),(e.nodes.some(t=>(n.get(t.id)===`queue`||n.get(t.id)===`broker`)&&e.edges.filter(e=>e.source===t.id).length>1)||i.some(e=>(e.multiplier??1)>1)||/fan.?out/i.test(r))&&t.add(`fan-out`),i.some(e=>e.executionType!==`SYNC_REQUEST_RESPONSE`)&&t.add(`async`),e.useCases.some(e=>e.scenarios.some(e=>e.outcome===`error`))&&t.add(`error paths`),(e.traffic?.length||e.requirements?.length)&&t.add(`HLD`),D.filter(e=>t.has(e))}function k(e,t,n){let r=t.replace(/^\s*import\s+"problem\.proschi"\s*$/m,``).trim(),i=e.replace(/^title\s+"(?:[^"\\]|\\.)*"(\s+"(?:[^"\\]|\\.)*")?\s*$/m,``).trim(),a=/^title\s+"(?:[^"\\]|\\.)*"\s+("(?:[^"\\]|\\.)*")\s*$/m.exec(e)?.[1],o=`title ${JSON.stringify(`${n}: reference solution`)}${a?` ${a}`:``}`;return d(`${o}\n\n# The problem as given\n${i}\n\n# The reference solution\n${r}\n`)}function A(e,t,n){if(n&&!e.tags.includes(n))return!1;let r=[e.title,e.description,...e.tags,e.keywords??``].join(` `).toLowerCase();return t.toLowerCase().split(/\s+/).filter(Boolean).every(e=>r.includes(e))}var j=a();function M(e,t,n,r,i){let{diagram:a}=l(r,i?{path:y,resolve:u({...i})}:void 0),o=a.useCases.length;return{id:e,title:t,description:n,source:r,...i?{files:i}:{},tags:O(a),keywords:[...new Set(a.nodes.map(e=>e.techStack))].join(` `),stats:`${a.nodes.filter(e=>e.kind===`component`||e.kind===`system`).length} nodes · ${o} use case${o===1?``:`s`}`}}var N=`ps-card text-left !p-4 !shadow-brutal-sm`;function P({onPick:e,onClose:a}){let[o,s]=(0,_.useState)(``),[c,l]=(0,_.useState)(),u=(0,_.useMemo)(()=>[...m.map(e=>M(e.id,e.name,e.description,e.source)),M(`drone-startup`,`Drone startup (team systems)`,`An org of teams, each a system box with its own design in a file: open one to edit it.`,w(),T)],[]),d=(0,_.useMemo)(g,[]),y=(0,_.useMemo)(()=>v.filter(e=>f(d,e.id)===`solved`),[d]),b=(0,_.useMemo)(()=>v.filter(e=>f(d,e.id)!==`solved`),[d]),[x,S]=(0,_.useState)(y.length?null:[]);(0,_.useEffect)(()=>{if(x)return;let e=!0;return r(async()=>{let{referenceSolution:e}=await import(`./referenceSolutions-D3UMTJ7l.js`);return{referenceSolution:e}},[],import.meta.url).then(({referenceSolution:t})=>{if(!e)return;let n=y.flatMap(e=>{let n=t(e.id);return n?[M(`solution-${e.id}`,e.title,e.summary,k(n.given,n.solution,e.title))]:[]});S(n)}),()=>{e=!1}},[x,y]),(0,_.useEffect)(()=>{let e=e=>e.key===`Escape`&&a();return document.addEventListener(`keydown`,e),()=>document.removeEventListener(`keydown`,e)},[a]);let C=[...u,...x??[]],E=D.filter(e=>C.some(t=>t.tags.includes(e))),O=u.filter(e=>A(e,o,c)),P=(x??[]).filter(e=>A(e,o,c)),F=c?[]:b.filter(e=>A({id:e.id,title:e.title,description:e.summary,tags:e.tags},o)),I=!O.length&&!P.length&&!F.length,L=(n,r)=>(0,j.jsxs)(`button`,{onClick:()=>e(n.source,n.files),"aria-label":r?`Reference solution: ${n.title}`:n.title,className:`${N} ps-card--interactive hover:!shadow-brutal-md`,children:[r&&(0,j.jsxs)(`div`,{className:`text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-1 flex items-center gap-1 !text-pass`,children:[(0,j.jsx)(t,{size:12,"aria-hidden":`true`}),` Solved · reference solution`]}),(0,j.jsx)(`div`,{className:`font-display text-lg font-bold leading-tight text-ink`,children:n.title}),(0,j.jsx)(`div`,{className:`mt-1 text-sm text-ink/75`,children:n.description}),(0,j.jsx)(`div`,{className:`mt-2 font-mono text-xs text-muted`,children:n.stats}),n.tags.length>0&&(0,j.jsx)(`ul`,{className:`mt-2 flex flex-wrap gap-1`,"aria-label":`Patterns`,children:n.tags.map(e=>(0,j.jsx)(`li`,{className:`rounded-sm border border-ink/20 px-1.5 py-px text-[11px] text-ink/80`,children:e},e))})]},n.id);return(0,j.jsx)(`div`,{className:`fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4`,onMouseDown:a,children:(0,j.jsxs)(`div`,{role:`dialog`,"aria-label":`Examples`,className:`flex w-full max-w-4xl max-h-[88vh] flex-col overflow-hidden rounded-brutal border-bw-2 border-ink bg-surface text-ink shadow-brutal-lg`,onMouseDown:e=>e.stopPropagation(),children:[(0,j.jsxs)(`div`,{className:`flex items-center justify-between gap-3 px-5 py-4 border-b-bw-2 border-ink`,children:[(0,j.jsxs)(`div`,{children:[(0,j.jsx)(`h2`,{className:`font-display text-2xl font-extrabold tracking-[-0.02em] text-ink`,children:`Start from…`}),(0,j.jsx)(`p`,{className:`text-sm text-muted`,children:`Each one opens as a new diagram; your work stays in your list of diagrams.`})]}),(0,j.jsx)(`button`,{onClick:a,"aria-label":`Close`,className:`p-1.5 rounded-md text-muted hover:bg-ink/10`,children:(0,j.jsx)(n,{size:18})})]}),(0,j.jsxs)(`div`,{className:`flex flex-col gap-2 px-5 pt-4`,children:[(0,j.jsxs)(`label`,{className:`relative block`,children:[(0,j.jsx)(`span`,{className:`sr-only`,children:`Search examples and solutions`}),(0,j.jsx)(i,{size:14,className:`pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted`,"aria-hidden":`true`}),(0,j.jsx)(`input`,{type:`search`,value:o,onChange:e=>s(e.target.value),placeholder:`Search: cache, Kafka, feed…`,autoFocus:!0,className:`${p} w-full !pl-8`})]}),(0,j.jsx)(`div`,{role:`group`,"aria-label":`Filter by pattern`,className:`flex flex-wrap gap-1.5`,children:E.map(e=>(0,j.jsx)(`button`,{"aria-pressed":c===e,onClick:()=>l(c===e?void 0:e),className:`rounded-full border-bw-1 border-ink/40 px-2.5 py-0.5 text-xs font-semibold text-ink hover:border-ink aria-pressed:border-ink aria-pressed:bg-pop-yellow aria-pressed:text-on-accent`,children:e},e))})]}),(0,j.jsxs)(`div`,{className:`min-h-0 flex-1 overflow-y-auto p-5 pt-3`,children:[O.length>0&&(0,j.jsxs)(`section`,{"aria-label":`Examples list`,children:[(0,j.jsx)(`h3`,{className:`text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-2`,children:`Examples`}),(0,j.jsx)(`div`,{className:`grid gap-3 sm:grid-cols-2`,children:O.map(e=>L(e,!1))})]}),P.length>0&&(0,j.jsxs)(`section`,{"aria-label":`Reference solutions`,className:`mt-5`,children:[(0,j.jsx)(`h3`,{className:`text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-2`,children:`Your solved problems: reference solutions`}),(0,j.jsx)(`div`,{className:`grid gap-3 sm:grid-cols-2`,children:P.map(e=>L(e,!0))})]}),x===null&&(0,j.jsx)(`p`,{className:`mt-5 text-sm text-muted`,children:`Loading your solved problems…`}),F.length>0&&(0,j.jsxs)(`section`,{"aria-label":`Locked solutions`,className:`mt-5`,children:[(0,j.jsx)(`h3`,{className:`text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-1`,children:`Reference solutions to unlock`}),(0,j.jsx)(`p`,{className:`mb-2 text-xs text-muted`,children:`A solution is the answer to its practice problem, so it shows here once you have solved the problem in this browser.`}),(0,j.jsx)(`ul`,{className:`grid gap-2 sm:grid-cols-2`,children:F.map(e=>(0,j.jsx)(`li`,{children:(0,j.jsxs)(`a`,{href:`../practice/${e.id}/`,className:`${N} flex items-start gap-2 !p-3 hover:!shadow-brutal-md`,children:[(0,j.jsx)(h,{size:14,className:`mt-0.5 shrink-0 text-muted`,"aria-hidden":`true`}),(0,j.jsxs)(`span`,{className:`min-w-0`,children:[(0,j.jsxs)(`span`,{className:`block text-sm font-bold text-ink`,children:[`Solve `,e.title,` to unlock`]}),(0,j.jsxs)(`span`,{className:`block text-xs text-muted`,children:[e.difficulty,` · `,e.tags.join(`, `)]})]})]})},e.id))})]}),I&&(0,j.jsxs)(`p`,{className:`py-8 text-center text-sm text-muted`,children:[`Nothing matches`,c?` the ${c} pattern`:``,o?` “${o}”`:``,`.`]})]})]})})}export{P as default};