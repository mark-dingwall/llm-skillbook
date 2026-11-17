import{i as e}from"./rolldown-runtime-COiEfhsA.js";import{An as t}from"./UseCasePlayback-CCNef_FD.js";import{n,r}from"./createLucideIcon-BNeA9cPo.js";import{B as i,H as a,V as o,mt as s,pt as c}from"./app-DfMQaCk5.js";import{n as l,r as u}from"./PartnerPanel-DATshFKM.js";var d=e(r(),1),f={format:1,hash:`a4c5624b3a1bb48a`,topics:[{id:`estimation`,title:`Estimation`,summary:`Back-of-envelope numbers: requests per second, storage, bandwidth and the constants behind them.`},{id:`networking`,title:`Networking`,summary:`DNS, load balancers, proxies and what happens between the client and the first server.`},{id:`api-design`,title:`API design`,summary:`Endpoints, pagination, idempotency keys and the contracts between services.`},{id:`caching`,title:`Caching`,summary:`Cache-aside, write policies, eviction, invalidation and hot keys.`},{id:`databases`,title:`Databases`,summary:`Indexes, storage engines, transactions and choosing a data store.`},{id:`replication`,title:`Replication`,summary:`Leaders and followers, synchronous and asynchronous copies, and replication lag.`},{id:`sharding`,title:`Sharding`,summary:`Splitting data across machines: partition keys, consistent hashing and hot partitions.`},{id:`consistency`,title:`Consistency`,summary:`CAP, quorums, isolation levels and the guarantees a reader can count on.`},{id:`queues`,title:`Queues`,summary:`Message queues, pub/sub, delivery guarantees and smoothing load with async work.`},{id:`streaming`,title:`Streaming`,summary:`Logs like Kafka, partitions and ordering, windows and aggregations over events.`},{id:`availability`,title:`Availability`,summary:`Nines, redundancy, failover and how availability combines across components.`},{id:`resilience`,title:`Resilience`,summary:`Timeouts, retries with backoff, circuit breakers, rate limits and graceful degradation.`},{id:`storage`,title:`Storage`,summary:`Object, block and file storage, CDNs for big files, and what bytes cost.`},{id:`realtime`,title:`Realtime`,summary:`WebSockets, push, presence and routing messages to connected clients.`},{id:`data-structures`,title:`Data structures`,summary:`Bloom filters, HyperLogLog, count-min sketches, geohashes and other tools of scale.`},{id:`security`,title:`Security`,summary:`Authentication and authorization, tokens and cookies, TLS between services, secrets, encryption and abuse.`},{id:`observability`,title:`Observability`,summary:`Metrics, logs and traces, SLOs and error budgets, percentiles and alerting on what users feel.`},{id:`coordination`,title:`Coordination`,summary:`Leader election, consensus, locks and fencing, distributed transactions, sagas and logical clocks.`}],cards:[{id:`api-gateway-scope`,topic:`api-design`,tags:[`api-design`,`networking`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What belongs in an API gateway, and what should stay out of it?`,back:`**In**: cross-cutting work done the same way for every request: routing,
authentication, rate limiting, TLS, request logging and metrics. **Out**:
business logic. A gateway full of per-service rules becomes a bottleneck that
every team must change and deploy.`},{id:`breaking-change`,topic:`api-design`,tags:[`api-design`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Clients that read the old name find nothing. Additive changes are safe as long
as clients ignore fields they do not know, which is why API guidelines ask
them to.`,type:`choice`,question:`Which change to a JSON API breaks existing clients?`,options:[{text:`Adding a new endpoint`,correct:!1},{text:`Adding a new field to a response`,correct:!1},{text:`Adding an optional query parameter`,correct:!1},{text:`Renaming a field in a response`,correct:!0}]},{id:`concurrent-idempotency-keys`,topic:`api-design`,tags:[`api-design`,`databases`],difficulty:`hard`,related:[`payments`],decks:[],version:1,retired:!1,distinctFrom:[`idempotency-key-design`],why:`"Check, then act" is a race: both servers see no key and both charge. An
atomic insert lets the database pick exactly one winner; the loser waits for
the winner's result or returns 409 Conflict.`,type:`choice`,question:`Two retries with the same idempotency key reach two servers at the same
moment. What stops both from charging the card?`,options:[{text:`Each server checks a cache for the key and proceeds if it is absent`,correct:!1},{text:`Inserting the key under a unique constraint before charging; the second insert fails`,correct:!0},{text:`Comparing the two requests' timestamps afterwards`,correct:!1},{text:`Nothing is needed; clients never retry that fast`,correct:!1}]},{id:`cursor-vs-offset-pagination`,topic:`api-design`,tags:[`api-design`,`databases`],difficulty:`medium`,related:[`news-feed`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`flip`,front:"Why do feeds use cursor pagination instead of `?page=N` (offset)?",back:`An offset makes the database skip N rows, which gets slower the deeper you go,
and new items shift the pages, so users see duplicates or miss posts. A cursor
(e.g. "after id 8231") seeks with an index and stays stable as items arrive.`},{id:`etag-lost-update`,topic:`api-design`,tags:[`api-design`,`consistency`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`This is optimistic concurrency over HTTP: no locks are held, and the loser
re-reads the resource and retries its change.`,type:`cloze`,text:`To stop two clients from overwriting each other's edits, the server returns
an {{0}} with the resource, and the client sends it back in an
{{1}} header when updating. A stale value gets
{{2}}.`,blanks:[[`ETag`],[`If-Match`],[`412`,`412 Precondition Failed`,`Precondition Failed`]]},{id:`evolving-mobile-apis`,topic:`api-design`,tags:[`api-design`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Old versions of your mobile app stay installed for years. How do you change
the API without breaking them?`,back:`Make changes **additive** only: new fields and endpoints, never removing or
renaming. Put breaking changes in a **new version** (e.g. \`/v2\`), keep the old
one running, track which clients still call it, and retire it only when usage
is negligible, announcing a sunset date first.`},{id:`graphql-tradeoff`,topic:`api-design`,tags:[`api-design`,`caching`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`GraphQL fixes over- and under-fetching, which is REST's weakness, but CDNs and
browsers cannot cache by URL, and a single query can be expensive to run
(nested resolvers, N+1 queries), so servers need query cost limits.`,type:`choice`,question:`What is a common cost of GraphQL compared with a REST API?`,options:[{text:`Clients must fetch more data than they need`,correct:!1},{text:`HTTP caching is harder, because queries usually go as POSTs to one endpoint`,correct:!0},{text:`It cannot describe types or a schema`,correct:!1},{text:`It needs a WebSocket for every query`,correct:!1}]},{id:`http-idempotent-methods`,topic:`api-design`,tags:[`api-design`,`resilience`],difficulty:`easy`,related:[`payments`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`PUT and DELETE leave the same state however often they are repeated. A
retried POST can charge a card twice unless the API takes an **idempotency
key** and remembers the requests it has already processed.`,type:`choice`,question:`Which HTTP method is **not** idempotent by definition, so retrying it can
create a second resource?`,options:[{text:`GET`,correct:!1},{text:`PUT`,correct:!1},{text:`DELETE`,correct:!1},{text:`POST`,correct:!0}]},{id:`idempotency-key-design`,topic:`api-design`,tags:[`api-design`,`resilience`],difficulty:`medium`,related:[`payments`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How should a server implement **idempotency keys** for a "create payment"
endpoint?`,back:`Store each key with a hash of the request and the response, under a **unique
constraint** in a durable, consistent store. On a repeat, return the stored
response instead of doing the work again; reject the same key with a
different body. Expire keys after a window such as 24 hours.`},{id:`keyset-tiebreaker`,topic:`api-design`,tags:[`api-design`,`databases`],difficulty:`hard`,related:[`news-feed`],decks:[],version:1,retired:!1,distinctFrom:[`cursor-vs-offset-pagination`],why:`With only the timestamp, "after 12:00:00.123" skips other posts from that same
instant. A composite cursor plus an index on (created_at, id) keeps the order
total and the seek fast.`,type:`choice`,question:"A feed is paged with a cursor on `created_at`. Why should the cursor also\ninclude the post id?",options:[{text:`Posts can share a timestamp, so (created_at, id) is needed for a unique order that never skips or repeats rows`,correct:!0},{text:`The id makes the cursor harder to guess`,correct:!1},{text:`Databases cannot index timestamps`,correct:!1},{text:`It lets clients jump directly to page 50`,correct:!1}]},{id:`long-running-operations`,topic:`api-design`,tags:[`api-design`,`queues`],difficulty:`easy`,related:[`video-streaming`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`An API call starts a video transcode that takes 10 minutes. How should the
API respond?`,back:`Do not hold the request open. Put the job on a queue and return **202
Accepted** with a job id (and a status URL). The client polls the status, or
gets a webhook or push when the job finishes.`},{id:`put-vs-patch`,topic:`api-design`,tags:[`api-design`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What is the difference between PUT and PATCH, and which is safe to retry?`,back:`**PUT** replaces the whole resource with the body sent, so repeating it gives
the same result: idempotent. **PATCH** applies a partial change; "set the
title" is safe to repeat, but "append an item" or "add 1" is not, so PATCH is
not idempotent in general.`},{id:`rate-limit-response`,topic:`api-design`,tags:[`api-design`,`resilience`],difficulty:`easy`,related:[`rate-limiter`],decks:[],version:1,retired:!1,distinctFrom:[],why:"Many APIs also send the limit, the remaining count and the reset time in\nheaders (such as `RateLimit-Limit` and `RateLimit-Remaining`), so\nwell-behaved clients slow down before they are rejected.",type:`cloze`,text:`A client over its rate limit should get HTTP status
{{0}}, ideally with a
{{1}} header saying when to try again.`,blanks:[[`429`,`429 Too Many Requests`,`Too Many Requests`],[`Retry-After`]]},{id:`rest-vs-grpc`,topic:`api-design`,tags:[`api-design`,`networking`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`When would you pick gRPC over REST with JSON?`,back:`For **internal service-to-service** calls: compact binary Protobuf, HTTP/2
streaming, and generated, typed clients from one schema. Keep REST for
**public and browser** APIs, where JSON is easy to read, HTTP caching works,
and browsers cannot call gRPC without a proxy.`},{id:`retryable-status`,topic:`api-design`,tags:[`api-design`,`resilience`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`503 (like 502, 504 and 429 Too Many Requests) usually means a temporary
condition, so retrying with backoff and jitter, honouring \`Retry-After\`, can
succeed. Most other 4xx errors mean the request itself is wrong, and sending
it again gets the same answer.`,type:`choice`,question:`Which response should a client retry automatically, after a delay?`,options:[{text:`400 Bad Request`,correct:!1},{text:`403 Forbidden`,correct:!1},{text:`404 Not Found`,correct:!1},{text:`503 Service Unavailable`,correct:!0}]},{id:`webhook-receiver`,topic:`api-design`,tags:[`api-design`,`queues`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What should a webhook receiver do so forged, replayed or repeated deliveries
cannot hurt it?`,back:`**Verify the signature** (an HMAC of the body with a shared secret) and reject
old timestamps to block replays. **Answer 2xx quickly** and do the work from a
queue. **Deduplicate by event id**, because senders retry and deliver at least
once.`},{id:`webhook-retry-window`,topic:`api-design`,tags:[`api-design`,`resilience`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A webhook sender retries failed deliveries up to 10 times, waiting 1 minute
before the first retry and doubling the wait each time. How long after the
first attempt does it give up?`,answer:17,unit:`hours`,tolerance:1.5,solution:`Waits: 1 + 2 + 4 + 8 + 16 + 32 + 64 + 128 + 256 + 512 minutes = 1,023
minutes (2¹⁰ − 1). 1,023 ÷ 60 ≈ **17 hours**. Exponential backoff covers a
long outage with few attempts.

Numbers: [Numbers to know](../docs/numbers/#powers-of-two-and-ten).`},{id:`active-active-vs-active-passive`,topic:`availability`,tags:[`availability`,`replication`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Active-active versus active-passive across two sites: what does each cost?`,back:`**Active-passive**: one site serves, the other waits. Data stays simple (one
writer), but the standby's capacity sits idle and failover takes time and may
fail when finally needed. **Active-active**: both serve, so failover is almost
instant and capacity is used, but each site needs headroom to take all the
load, and writes in both sites must be replicated or reconciled.`},{id:`availability-in-series`,topic:`availability`,tags:[`availability`],difficulty:`medium`,related:[],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`In series, both must be up: 0.999 × 0.999 ≈ 0.998. Every hop lowers the
total. Redundancy works the other way: two copies in parallel are down only
when both are, 1 − 0.001² = 99.9999%.`,type:`choice`,question:`A request passes through two components in a row, each 99.9% available.
What is the availability of the whole path?`,options:[{text:`About 99.8%`,correct:!0},{text:`99.9%`,correct:!1},{text:`About 99.9999%`,correct:!1},{text:`99.95%`,correct:!1}]},{id:`beat-your-dependency`,topic:`availability`,tags:[`availability`,`resilience`],difficulty:`medium`,related:[`payments`,`notification-fanout`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Your service calls a provider that is only 99% available. How can your
service be more available than it?`,back:`Do not need it on every request: serve the **last good value from a cache**,
fail over to a **second provider**, or **accept the work and queue it**, so it
finishes when the provider is back. Without such a fallback, your
availability can never exceed the provider's.`},{id:`cell-architecture`,topic:`availability`,tags:[`availability`,`resilience`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What is a cell-based architecture, and what does it buy?`,back:`The service is split into many independent copies (**cells**), each with its
own servers and data, serving a fixed slice of users; a thin router sends each
user to their cell. A bad deploy, a poison request or an overload hits **one
cell's users**, not everyone. Changes can roll out cell by cell.`},{id:`config-push-local-reads`,topic:`availability`,tags:[`availability`,`replication`],difficulty:`medium`,related:[`config-push`],decks:[],version:1,retired:!1,distinctFrom:[],why:`The central store would have to take every request's reads from every data center, and each request would wait on a link to the core and fail with it. A full local copy, updated in the background, takes the core off the request path entirely. The price is staleness: a change reaches the edge seconds after it is written.`,type:`choice`,question:`A CDN's edge servers read customer settings on every request. Why does each server read them from a copy on its own disk rather than from the central config store?`,options:[{text:`Local reads take microseconds, and a data center cut off from the core keeps serving`,correct:!0},{text:`The central store cannot be replicated`,correct:!1},{text:`A local copy is always more up to date than the central store`,correct:!1},{text:`Local disks are cheaper per GB than the central store's disks`,correct:!1}]},{id:`correlated-failures`,topic:`availability`,tags:[`availability`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Shared racks, power, networks, zones, configuration pushes and the same bug
can take down both at once. Spread replicas over failure domains and roll out
changes gradually so failures stay independent.`,type:`choice`,question:`The math said two replicas give about 99.9999%, but both went down together.
Which assumption broke?`,options:[{text:`That the two replicas fail independently`,correct:!0},{text:`That availabilities multiply in series`,correct:!1},{text:`That the replicas use the same software version`,correct:!1},{text:`That a replica's availability is under 100%`,correct:!1}]},{id:`deep-health-checks`,topic:`availability`,tags:[`availability`,`resilience`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Should a load balancer's health check also check the database? What can go
wrong?`,back:`If every server's check fails when the shared database has a hiccup, the load
balancer marks **all servers unhealthy at once** and takes the whole service
down, even for requests that did not need the database. Keep the routing
check about the server itself, and handle dependency failures with
degradation instead.`},{id:`error-budget`,topic:`availability`,tags:[`availability`,`estimation`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A service has a 99.95% success-rate SLO over 30 days and serves 1 million
requests a day. How many failed requests can it afford in that period?`,answer:15e3,unit:`failed requests`,tolerance:1.5,solution:`30 days × 1,000,000 = 30,000,000 requests. The budget is 0.05% of them:
30,000,000 × 0.0005 = **15,000 failed requests**. When the budget is spent,
teams slow down risky changes until it recovers.

Numbers: [Numbers to know](../docs/numbers/#availability-nines).`},{id:`four-nines-per-year`,topic:`availability`,tags:[`availability`,`estimation`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`three-nines-downtime`],type:`estimate`,question:`A service promises 99.99% availability. How much downtime does that allow in
a year?`,answer:53,unit:`minutes per year`,tolerance:1.5,solution:`A year has 365 × 24 × 60 = 525,600 minutes. 0.01% of that is 525,600 ×
0.0001 ≈ **53 minutes a year**, or about 4.3 minutes a month. Each extra nine
divides the allowed downtime by ten.

Numbers: [Numbers to know](../docs/numbers/#availability-nines).`},{id:`multi-region-failover-headroom`,topic:`availability`,tags:[`availability`,`estimation`],difficulty:`medium`,related:[`multi-region-active-active`],decks:[],version:1,retired:!1,distinctFrom:[`surviving-a-zone`],why:`After the failover one region carries everything, so each must be able to
double its load: under 50% normally, a little less to keep room for a lost
instance. Scaling out as traffic shifts helps, but cold instances and caches
take time, so traffic is moved gradually. A third region lowers the bar: two
survivors split the load, so each may run at up to two thirds.`,type:`choice`,question:`Two active regions each serve half the members. If one fails, DNS sends
everyone to the other. What is the most of its capacity each region may use
on a normal day?`,options:[{text:`Under 50%, so it can take the other half on top`,correct:!0},{text:`Under 70%, the usual hot threshold`,correct:!1},{text:`Under 90%, since failover is rare`,correct:!1},{text:`Any amount: the region scales out when traffic arrives`,correct:!1}]},{id:`rto-and-rpo`,topic:`availability`,tags:[`availability`,`replication`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Nightly backups mean an RPO of up to a day; asynchronous replication, seconds;
synchronous replication, zero. RTO depends on how automated the failover or
restore is.`,type:`cloze`,text:`How much recent data you can afford to lose in a disaster, measured in time,
is the {{0}}. How long you can afford to be down
is the {{1}}.`,blanks:[[`RPO`,`recovery point objective`],[`RTO`,`recovery time objective`]]},{id:`safe-deploys`,topic:`availability`,tags:[`availability`,`resilience`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Many outages start with a change. How do you limit the damage of a bad
deploy?`,back:`Roll it out **gradually**: a canary on a small share of traffic, then wider
stages, with automatic **rollback** when error or latency metrics get worse.
Feature flags let you turn off new behaviour without a redeploy. Deploy one
zone or region at a time.`},{id:`surviving-a-zone`,topic:`availability`,tags:[`availability`,`estimation`],difficulty:`medium`,related:[`ride-matching`],decks:[],version:1,retired:!1,distinctFrom:[],why:`After a zone fails, the 2 remaining zones must carry all 6 servers' worth of
load: 3 per zone. 3 zones × 3 = 9. In general, with Z zones you need
N × Z ÷ (Z − 1).`,type:`choice`,question:`Peak load needs 6 servers. They are spread evenly over 3 availability zones,
and the service must survive losing a whole zone. How many servers do you
run?`,options:[{text:`6`,correct:!1},{text:`7`,correct:!1},{text:`9`,correct:!0},{text:`18`,correct:!1}]},{id:`three-nines-downtime`,topic:`availability`,tags:[`availability`],difficulty:`easy`,related:[],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A service promises 99.9% availability. How much downtime does that allow in a
30-day month?`,answer:43,unit:`minutes per month`,tolerance:1.5,solution:`30 days × 24 h × 60 min = 43,200 minutes. 0.1% of that is **43.2 minutes**.
For reference: 99.99% allows about 4.3 minutes a month, 99% about 7.2 hours.

Numbers: [Numbers to know](../docs/numbers/#availability-nines).`},{id:`three-replicas-parallel`,topic:`availability`,tags:[`availability`,`replication`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`availability-in-series`],type:`estimate`,question:`Three independent replicas are each 95% available, and the service is up
while any one of them is. How many minutes a month (30 days) is it down?`,answer:5.4,unit:`minutes per month`,tolerance:1.5,solution:`All three must be down at once: 0.05³ = 0.000125, so availability is
99.9875%. A month has 43,200 minutes: 43,200 × 0.000125 ≈ **5.4 minutes**.
Three mediocre replicas beat one excellent server, as long as their failures
really are independent.

Numbers: [Numbers to know](../docs/numbers/#availability-nines).`},{id:`zero-rpo-setup`,topic:`availability`,tags:[`availability`,`replication`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`rto-and-rpo`],why:`Only a synchronous copy guarantees every acknowledged write exists elsewhere
(an RPO of zero). Asynchronous replication loses the last seconds, and backups
or snapshots lose everything since they were taken.`,type:`choice`,question:`Which setup loses no acknowledged writes if the database's availability zone
is destroyed?`,options:[{text:`Nightly backups to object storage`,correct:!1},{text:`Asynchronous replication to another zone`,correct:!1},{text:`Synchronous replication to another zone before each commit is acknowledged`,correct:!0},{text:`Hourly disk snapshots`,correct:!1}]},{id:`average-latency-with-cache`,topic:`caching`,tags:[`caching`,`estimation`],difficulty:`medium`,related:[`url-shortener`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A cache hit takes 1 ms. A miss takes 20 ms (cache check plus database read).
With a 90% hit rate, what is the average read latency?`,answer:2.9,unit:`ms`,tolerance:1.5,solution:`0.9 × 1 ms + 0.1 × 20 ms = 0.9 + 2.0 = **2.9 ms**. The 10% of misses make
up two thirds of the average, and they set the p99, so improving the miss
path often matters more than speeding up hits.

Numbers: [Numbers to know](../docs/numbers/#latency).`},{id:`cache-aside`,topic:`caching`,tags:[`caching`],difficulty:`easy`,related:[`url-shortener`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Walk through a read with the **cache-aside** pattern.`,back:`1. The app looks up the key in the cache.
2. On a hit, it returns the value.
3. On a miss, it reads the database, writes the value into the cache (with a
   TTL) and returns it.

The cache holds only what was asked for, and the app owns all the logic.`},{id:`cache-cannot-decide`,topic:`caching`,tags:[`caching`,`consistency`],difficulty:`medium`,related:[`ticket-booking`,`flash-sale`],decks:[],version:1,retired:!1,distinctFrom:[],why:`A cache can be stale or lose writes, so two buyers could both see the seat
as free. The final check belongs in the database, as one conditional write;
the cache can still serve the seat map people browse.`,type:`choice`,question:`Which decision should never be made from a cache alone?`,options:[{text:`Which trending topics to show`,correct:!1},{text:`Whether a seat is still free when a fan pays for it`,correct:!0},{text:`Which avatar URL to show for a user`,correct:!1},{text:`Which product page HTML to serve`,correct:!1}]},{id:`cache-stampede`,topic:`caching`,tags:[`caching`,`resilience`],difficulty:`medium`,related:[`social-graph-cache`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`Other fixes: refresh hot keys before they expire, and add random jitter to
TTLs so many keys do not expire in the same second.`,type:`cloze`,text:`When a hot key expires and thousands of requests miss at once and all hit the
database, it is a {{0}}. Letting one
request rebuild the value while the others wait for it is called
{{1}}.`,blanks:[[`cache stampede`,`thundering herd`,`dogpile`],[`request coalescing`,`single flight`,`singleflight`,`coalescing`]]},{id:`cdn-cache-control`,topic:`caching`,tags:[`caching`,`networking`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:"`s-maxage` applies only to shared caches such as CDNs and overrides `max-age`\nthere. `private` forbids shared caches, `no-store` forbids all caching, and\n`no-cache` makes every cache revalidate before each use.",type:`choice`,question:`You want CDNs to cache a page for a day but browsers for only a minute. Which
header does that?`,options:[{text:"`Cache-Control: public, max-age=60, s-maxage=86400`",correct:!0},{text:"`Cache-Control: private, max-age=86400`",correct:!1},{text:"`Cache-Control: no-store`",correct:!1},{text:"`Cache-Control: no-cache, max-age=86400`",correct:!1}]},{id:`choosing-a-ttl`,topic:`caching`,tags:[`caching`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What do you trade when you choose a cache TTL?`,back:`A **short TTL** keeps data fresh but causes more misses and database load. A
**long TTL** gives a high hit rate but serves stale data for longer after a
change. Pick it from how stale each kind of data may be, and add random
jitter so keys written together do not all expire together.`},{id:`cold-cache-restart`,topic:`caching`,tags:[`caching`,`resilience`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why can restarting a whole cache cluster take down the database behind it,
and how do you avoid that?`,back:`An empty cache misses on every read, so the database suddenly gets the full
read load instead of a few percent of it. Restart nodes **one at a time**,
**warm** the cache with the hottest keys first, or admit traffic gradually,
and have the database shed load rather than fall over.`},{id:`delete-on-write`,topic:`caching`,tags:[`caching`,`consistency`],difficulty:`hard`,related:[`social-graph-cache`],decks:[],version:1,retired:!1,distinctFrom:[],why:`If writer A updates the database then writer B does, but B's cache write
lands first and A's second, the cache keeps A's old value until the TTL ends.
After a delete, the next read loads whatever the database holds now.`,type:`choice`,question:`After updating a row in the database, why do most cache-aside systems
**delete** the cache key rather than write the new value into it?`,options:[{text:`Two concurrent writers can set the cache in the wrong order and leave the older value there; a delete cannot`,correct:!0},{text:`Deleting a key is faster than writing one`,correct:!1},{text:`Caches cannot overwrite an existing key`,correct:!1},{text:`Deleting keeps the hit rate higher`,correct:!1}]},{id:`early-recomputation`,topic:`caching`,tags:[`caching`,`resilience`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`cache-stampede`],why:`Because only an occasional reader refreshes early, the key is rebuilt once
instead of by thousands of readers at the moment it expires, without any
lock.`,type:`cloze`,text:`To keep a hot key from expiring under load, a reader can refresh it at random
shortly before its TTL ends, more likely the closer expiry is. This is
{{0}}.`,blanks:[[`probabilistic early expiration`,`probabilistic early recomputation`,`early recomputation`,`XFetch`]]},{id:`feed-ids-and-objects`,topic:`caching`,tags:[`caching`],difficulty:`medium`,related:[`news-feed`],decks:[],version:1,retired:!1,distinctFrom:[],why:`A popular post can be in millions of feeds. Copying whole posts would make
every edit, like count or deletion a million-way write; with ids, the feed
lists stay small and the post objects change once.`,type:`choice`,question:`A feed cache stores each user's feed as a list of post ids, and the posts
themselves in a separate cache. Why split them?`,options:[{text:`Ids compress better than posts`,correct:!1},{text:`An edited post is updated in one place, not in every feed that contains it`,correct:!0},{text:`It lets the cache skip TTLs`,correct:!1},{text:`Posts cannot be stored in a list`,correct:!1}]},{id:`fingerprinted-assets`,topic:`caching`,tags:[`caching`,`storage`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:"Why do sites name static files with a content hash, like `app.3f9a2c.js`?",back:`A file with a given name never changes, so browsers and CDNs can cache it
**for a year** (\`immutable\`). A new release produces new file names, so users
get it immediately, with no purge and no stale mixes of old and new files.
Only the small HTML page that links them needs a short TTL.`},{id:`hit-rate-to-db-load`,topic:`caching`,tags:[`caching`,`estimation`,`databases`],difficulty:`easy`,related:[`url-shortener`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A service gets 100,000 reads/s, and its cache hit rate is 95%. How many reads
per second reach the database?`,answer:5e3,unit:`database reads/s`,tolerance:1.5,solution:`Misses are 100% − 95% = 5%. 100,000 × 0.05 = **5,000 reads/s**. If the hit
rate drops to 90%, misses double to 10,000/s: the database is sized by the
miss rate, so a small drop in hit rate can overload it.

Numbers: [Numbers to know](../docs/numbers/#servers-and-data-stores).`},{id:`hot-key-replicas`,topic:`caching`,tags:[`caching`,`sharding`],difficulty:`hard`,related:[`discord-messages`,`social-graph-cache`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`One cache key gets 1 million reads a second, more than a single cache node
can serve. What are the usual fixes?`,back:"**Copy the key**: store it as `key#1` … `key#N` on different nodes and read a\nrandom copy (writes update all of them). Or add a small **in-process cache**\non each app server with a TTL of a second or so, so most reads never leave\nthe server. Both trade some staleness for spreading the load."},{id:`lfu-weakness`,topic:`caching`,tags:[`caching`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`lru-vs-lfu-scan`],type:`flip`,front:`What is the weakness of plain LFU eviction, and how do real caches handle it?`,back:`Counts only grow, so a key that was hugely popular last week can stay forever
while new popular keys are evicted before they collect hits. Real
implementations **decay the counts over time** (Redis LFU does) or combine
recency with frequency (as W-TinyLFU in Caffeine does).`},{id:`lru-vs-lfu-scan`,topic:`caching`,tags:[`caching`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Under LRU the scan makes every one-off key "recently used", pushing out the
keys real users ask for all day. LFU keeps the keys with many hits, so keys
touched once are evicted first.`,type:`choice`,question:`Every night a batch job reads each of millions of keys once, and the next
morning the cache hit rate has collapsed. Which eviction policy would have
resisted that?`,options:[{text:`LRU: evict the least recently used key`,correct:!1},{text:`LFU: evict the least frequently used key`,correct:!0},{text:`FIFO: evict the oldest inserted key`,correct:!1},{text:`Random: evict a randomly chosen key`,correct:!1}]},{id:`media-processing-generate-once`,topic:`caching`,tags:[`caching`,`storage`],difficulty:`medium`,related:[`media-processing`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`A thumbnail takes 50 ms of worker time to render and is viewed thousands of
times. Why store it instead of rendering it again on each CDN miss?`,back:`A derived output of an unchanged file never changes, so **generate it once,
store it keyed by file version, and serve it many times**. Rendering on each
miss puts the whole miss rate on the worker pool: at 50k views a second, a
5% miss rate is 2,500 renders a second, more work than the uploads create.`},{id:`multi-region-cache-invalidation`,topic:`caching`,tags:[`caching`,`replication`],difficulty:`hard`,related:[`multi-region-active-active`],decks:[],version:1,retired:!1,distinctFrom:[],why:`If the invalidation arrives before the database replication, B's next read
can load the old row and cache it again. A short TTL or a delayed second
delete closes that window.`,type:`flip`,front:`Each region has its own cache in front of a database that replicates
between regions. A write lands in region A. How does region B's cache stop
serving the old value, without replicating the cache itself?`,back:`Region A sends B an **invalidation** for the key (Netflix's EVCache client
puts it on a queue to the other region). B deletes the entry, and its next
read falls through to its own database copy and fills the cache again.`},{id:`negative-caching`,topic:`caching`,tags:[`caching`,`resilience`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Without it, a client (or an attacker) asking for random missing ids sends
every request straight to the database. Give negative entries a short TTL, so
an item created later appears quickly; a Bloom filter of existing keys is
another guard.`,type:`cloze`,text:`Storing "this key does not exist" in the cache, so repeated lookups for a
missing item do not all reach the database, is called
{{0}}.`,blanks:[[`negative caching`,`caching negative results`,`negative cache`]]},{id:`recommendations-precomputed-features`,topic:`caching`,tags:[`caching`,`databases`],difficulty:`medium`,related:[`recommendations`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Features that summarise long histories change slowly, so compute them in
batches offline and load them into a fast online store. A warehouse query
takes around half a second and serves only a few hundred a second; the
online store answers 500 keys in about a millisecond. The cost is
staleness: the features are as old as the last batch.`,type:`choice`,question:`A ranking model needs features computed from months of logged interactions
for each of 500 candidates, within a 300 ms budget. Where should a request
read them?`,options:[{text:`Query the data warehouse that holds the logs`,correct:!1},{text:`A key-value store or cache that an offline job fills, in one batched read`,correct:!0},{text:`Recompute them from the raw events in the request`,correct:!1},{text:`Ask each candidate's author service in parallel`,correct:!1}]},{id:`redis-vs-memcached`,topic:`caching`,tags:[`caching`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`When would you choose Redis over Memcached as a cache?`,back:`When you need more than get and set: **data structures** (sorted sets for
leaderboards, counters, lists), **atomic operations**, optional
**persistence** and built-in **replication**. Memcached is a simpler,
multithreaded key-value cache, a fine fit when strings with a TTL are all you
need.`},{id:`stale-set-race`,topic:`caching`,tags:[`caching`,`consistency`],difficulty:`hard`,related:[`social-graph-cache`],decks:[],version:1,retired:!1,distinctFrom:[`delete-on-write`],type:`flip`,front:`Even with delete-on-write, cache-aside can end up caching a stale value. How,
and what bounds the damage?`,back:`A reader misses and reads the **old** value from the database; a writer then
updates the database and deletes the key; finally the reader writes its old
value into the cache. It stays stale until the TTL. Fixes: a short TTL as a
bound, or **leases** (as in Facebook's memcache) that reject a set after the
key was deleted.`},{id:`two-level-cache`,topic:`caching`,tags:[`caching`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`You add an in-process cache on each app server in front of a shared Redis.
What do you gain and what do you pay?`,back:`**Gain**: hits with no network hop at all, and less load on Redis. **Pay**:
each server holds its own copy, so memory is duplicated and invalidation must
reach every server (or you accept staleness up to a short TTL). Keep the
local layer small and its TTL short.`},{id:`write-around-for-bulk`,topic:`caching`,tags:[`caching`,`databases`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Writing the import through the cache would evict the keys people actually
read in favour of records nobody asks for. Write-around keeps the cache for
what is read, at the cost of a miss on the first read of a new record.`,type:`choice`,question:`A job imports 50 million records that are rarely read in the days after.
Which cache write policy fits?`,options:[{text:`Write-through: write the cache and the database on every write`,correct:!1},{text:`Write-back: write the cache, flush to the database later`,correct:!1},{text:`Write-around: write only the database; reads fill the cache when needed`,correct:!0},{text:`Refresh-ahead: reload every key before it expires`,correct:!1}]},{id:`write-back-risk`,topic:`caching`,tags:[`caching`,`databases`],difficulty:`medium`,related:[],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`Write-back acknowledges before the data reaches durable storage, so anything
not yet flushed dies with the node. It buys the lowest write latency at that
price.`,type:`choice`,question:`Which cache write policy can **lose acknowledged writes** if the cache node
crashes?`,options:[{text:`Write-through: write the cache and the database before acknowledging`,correct:!1},{text:`Write-back: acknowledge after writing the cache, flush to the database later`,correct:!0},{text:`Write-around: write only the database and let reads fill the cache`,correct:!1},{text:`Cache-aside with a TTL`,correct:!1}]},{id:`cap-during-a-partition`,topic:`consistency`,tags:[`consistency`,`availability`],difficulty:`medium`,related:[],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`PACELC adds the other half: even without a partition (Else), you trade
Latency against Consistency, for example by waiting for replicas or not.`,type:`flip`,front:`What does the CAP theorem actually force you to choose, and when?`,back:`Only **during a network partition**: either refuse some requests to stay
consistent (CP), or answer them with possibly stale data to stay available
(AP). When the network is healthy, you can have both.`},{id:`causal-consistency`,topic:`consistency`,tags:[`consistency`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Causal consistency guarantees that if one write depends on another, everyone
sees them in that order. Linearizability also prevents it but costs much more;
read-your-writes only covers your own writes, and eventual consistency allows
any order for a while.`,type:`choice`,question:`In a comment thread, a reader sees a reply before the question it answers.
What is the **weakest** guarantee that rules this out?`,options:[{text:`Linearizability`,correct:!1},{text:`Causal consistency`,correct:!0},{text:`Read-your-writes`,correct:!1},{text:`Eventual consistency`,correct:!1}]},{id:`crdts`,topic:`consistency`,tags:[`consistency`,`replication`],difficulty:`medium`,related:[`shopping-cart`,`collaborative-docs`],decks:[],version:1,retired:!1,distinctFrom:[],why:`They let every replica accept writes without coordination, which suits
collaborative editing, counters and carts. Not every operation can be
expressed that way, such as "only if the balance stays positive".`,type:`cloze`,text:`Data types such as grow-only counters and add-wins sets, which merge
concurrent updates from different replicas automatically and always converge
to the same value, are called
{{0}}.`,blanks:[[`CRDTs`,`CRDT`,`conflict-free replicated data types`,`conflict-free replicated data type`]]},{id:`linearizability`,topic:`consistency`,tags:[`consistency`,`replication`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What does **linearizability** promise that eventual consistency does not,
and what does it cost?`,back:`Once a write completes, **every later read sees it** (or something newer), as
if there were a single copy of the data. It costs coordination on each
operation (extra round trips, a leader or a quorum), so higher latency, and
some requests must fail during a partition.`},{id:`never-reject-an-add`,topic:`consistency`,tags:[`consistency`,`replication`,`availability`],difficulty:`medium`,related:[`shopping-cart`],decks:[],version:1,retired:!1,distinctFrom:[],why:`The requirement picks availability over consistency (AP). Any replica takes
the add, concurrent versions are kept and merged (union of items), and the
cost is that a removed item can occasionally reappear.`,type:`choice`,question:`A shopping cart must accept "add item" even during a network partition or
when a database node is down. Which design fits?`,options:[{text:`One SQL primary with synchronous replicas`,correct:!1},{text:`A Raft group per cart`,correct:!1},{text:`Leaderless replication with versioned carts merged on read`,correct:!0},{text:`Two-phase commit between the cart replicas`,correct:!1}]},{id:`odd-cluster-size`,topic:`consistency`,tags:[`consistency`,`availability`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`raft-failures-tolerated`],why:`Adding a fourth node raises the majority from 2 to 3 without raising the
number of failures tolerated. It also adds one more node to every write.`,type:`choice`,question:`Why do consensus clusters (etcd, ZooKeeper) use 3 or 5 nodes rather than 4?`,options:[{text:`4 nodes need a majority of 3, so they survive only 1 failure, the same as 3 nodes, with more traffic`,correct:!0},{text:`An even number of nodes can never elect a leader`,correct:!1},{text:`4 nodes would need two leaders`,correct:!1},{text:`Odd numbers make hashing faster`,correct:!1}]},{id:`quorum-read-size`,topic:`consistency`,tags:[`consistency`,`replication`],difficulty:`medium`,related:[`distributed-kv`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`When R + W > N, every read set overlaps every write set in at least one
replica. 2 + 2 > 3, so R = 2 suffices, and it survives one replica being down.`,type:`choice`,question:`A key is stored on N = 3 replicas, and writes wait for W = 2 of them. How
many replicas must a read ask (R) to be sure it sees the latest write?`,options:[{text:`1`,correct:!1},{text:`2`,correct:!0},{text:`3`,correct:!1},{text:`It cannot be guaranteed with replicas`,correct:!1}]},{id:`quorum-replica-load`,topic:`consistency`,tags:[`consistency`,`replication`,`estimation`],difficulty:`hard`,related:[`discord-messages`,`github-repo-replication`,`distributed-kv`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A store with N = 3 sends each write to all 3 replicas and each read to 2
replicas (R = 2). Clients make 10,000 writes/s and 30,000 reads/s. How many
operations per second do the replicas handle in total?`,answer:9e4,unit:`replica operations/s`,tolerance:1.5,solution:`Writes: 10,000 × 3 = 30,000. Reads: 30,000 × 2 = 60,000. Total =
**90,000 operations/s**, more than twice the 40,000 the clients send. Size
the replicas for that multiplied load.

Numbers: [Numbers to know](../docs/numbers/#servers-and-data-stores).`},{id:`raft-commit`,topic:`consistency`,tags:[`consistency`,`replication`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How does Raft commit a write?`,back:`Clients send writes to the **leader**, which appends the entry to its log and
sends it to the followers. Once a **majority** has stored it, the entry is
committed: the leader applies it and answers the client, and followers apply
it as they learn the commit point. A leader that loses its majority cannot
commit anything.`},{id:`raft-failures-tolerated`,topic:`consistency`,tags:[`consistency`,`availability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`A write commits once a majority stores it: 3 of 5. With 2 nodes down, the
remaining 3 are still a majority. In general, 2f + 1 nodes tolerate f
failures.`,type:`choice`,question:`A Raft cluster has 5 nodes. How many can fail while it still commits writes?`,options:[{text:`1`,correct:!1},{text:`2`,correct:!0},{text:`3`,correct:!1},{text:`4`,correct:!1}]},{id:`raft-term`,topic:`consistency`,tags:[`consistency`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`raft-commit`],why:`Messages carry the term, so a node that sees a higher term steps down. That is
how an old leader coming back from a partition finds out it was replaced.`,type:`cloze`,text:`Each Raft election starts a new {{0}}. A node votes for at most one
candidate per term, so at most one {{1}} can be elected in it.`,blanks:[[`term`],[`leader`]]},{id:`saga-isolation`,topic:`consistency`,tags:[`consistency`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`saga-over-2pc`],type:`flip`,front:`What does a saga give up compared with one ACID transaction?`,back:`**Isolation**: other requests see the in-between states (the card is charged
but the order is not yet confirmed). Every step needs a **compensating
action**, designed and idempotent, and some steps cannot be undone (an email
was sent), so they go last or get a "sorry" follow-up.`},{id:`saga-over-2pc`,topic:`consistency`,tags:[`consistency`,`queues`],difficulty:`medium`,related:[`payments`],decks:[],version:1,retired:!1,distinctFrom:[],why:`A saga avoids locks held across services. If shipping fails, the saga runs
the compensations: release the stock, refund the payment. It is orchestrated
by a coordinator or choreographed with events.`,type:`choice`,question:`Placing an order spans the payment, inventory and shipping services, each
with its own database and team. What is the usual way to keep them
consistent?`,options:[{text:`Two-phase commit across the three databases`,correct:!1},{text:`A saga: local transactions in order, each with a compensating action if a later step fails`,correct:!0},{text:`One shared database for all three services`,correct:!1},{text:`Retry every step forever until it succeeds`,correct:!1}]},{id:`sloppy-quorum`,topic:`consistency`,tags:[`consistency`,`replication`,`availability`],difficulty:`hard`,related:[`shopping-cart`,`distributed-kv`],decks:[],version:1,retired:!1,distinctFrom:[`quorum-read-size`],type:`flip`,front:`What is a **sloppy quorum** with hinted handoff, and what does it cost?`,back:`When some of a key's home replicas are unreachable, the write goes to other
healthy nodes, which hold it with a "hint" and hand it back when the home
replicas return. Writes stay available, but **R + W > N no longer guarantees**
that a read sees the latest write until the handoff completes.`},{id:`transactional-outbox`,topic:`consistency`,tags:[`consistency`,`queues`,`databases`],difficulty:`medium`,related:[`payments`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Either two-step order leaves a gap: a crash between the steps loses one
side. The outbox makes both one database transaction; the relay (polling or
CDC) publishes at least once, so consumers must deduplicate.`,type:`choice`,question:`A service must save an order and publish an "order created" event, and never
do one without the other. How?`,options:[{text:`Publish the event, then write the order`,correct:!1},{text:`Write the order, then publish the event`,correct:!1},{text:`Write the order and the event to an outbox table in one transaction; a relay publishes from it`,correct:!0},{text:`Publish the event and let a consumer write the order later`,correct:!1}]},{id:`two-phase-commit-blocking`,topic:`consistency`,tags:[`consistency`,`databases`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What is the main weakness of two-phase commit (2PC)?`,back:`It **blocks**: once participants vote "yes" in the prepare phase, they must
hold their locks until the coordinator says commit or abort. If the
coordinator crashes then, they cannot decide alone and stay stuck until it
recovers. Every transaction also pays extra round trips and is only as
available as all participants together.`},{id:`unique-username`,topic:`consistency`,tags:[`consistency`,`databases`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`With eventual consistency, two replicas can each accept the name and only
find the conflict later, when one user has to be told their account name
changed.`,type:`cloze`,text:`Making sure two people cannot register the same username at the same moment
needs a {{0}} operation, such as a
unique constraint or a compare-and-set.`,blanks:[[`linearizable`,`strongly consistent`,`consensus`]]},{id:`version-vectors`,topic:`consistency`,tags:[`consistency`,`replication`],difficulty:`hard`,related:[`shopping-cart`,`distributed-kv`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What can version vectors (vector clocks) tell you that timestamps cannot?`,back:`Whether two versions are **concurrent** (neither write had seen the other)
or one **happened after** the other. If one follows the other, keep the newer;
if they are concurrent, keep both as siblings and merge them, instead of
silently dropping one as last-write-wins does.`},{id:`when-eventual-is-fine`,topic:`consistency`,tags:[`consistency`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`When is eventual consistency good enough, and when is it not?`,back:`**Fine** when a briefly stale value harms no one: like and view counts,
feeds, profile pictures, "last seen". **Not fine** when a decision depends on
the latest value: account balances, the last seat or item in stock, unique
usernames. Many systems mix both, per kind of data.`},{id:`distributed-cron-skip-overlapping-runs`,topic:`coordination`,tags:[`coordination`,`databases`],difficulty:`medium`,related:[`distributed-cron`],decks:[],version:1,retired:!1,distinctFrom:[],why:`A file lock only works when every run happens on the same machine. With
runs spread over a pool, the state has to live somewhere every machine and
the scheduler can see: a table of runs, indexed by script name so the "is it
still running?" lookup stays fast. The same table shows engineers whether a
long run is still going or has failed.`,type:`choice`,question:`A cron script runs every 5 minutes but sometimes takes 20. Scripts now run
on any machine of a shared worker pool. How does the scheduler avoid
starting a second copy while the first is still running?`,options:[{text:`Record each run as a row (enqueued, in progress, done) in a shared database, and skip the script while it has an active row`,correct:!0},{text:"Take a `flock` on the lock file before the script starts",correct:!1},{text:`Give the queue message a short time-to-live so a late copy expires`,correct:!1},{text:`Run the scheduler on a single machine so it never fires twice`,correct:!1}]},{id:`ephemeral-znode`,topic:`coordination`,tags:[`coordination`],difficulty:`medium`,related:[`snowflake-ids`],decks:[],version:1,retired:!1,distinctFrom:[`zookeeper-etcd-uses`],why:`A client that crashes stops sending heartbeats, its session times out, and
its node disappears; others watching it can take over. Adding a sequence
number (ephemeral sequential nodes) gives each client a unique id or a place
in a lock queue.`,type:`cloze`,text:`ZooKeeper deletes an {{0}} znode automatically when the session of
the client that created it ends, which makes it a natural way to track live
members or hold a lock. etcd does the same with keys attached to a
{{1}}.`,blanks:[[`ephemeral`],[`lease`]]},{id:`fencing-tokens`,topic:`coordination`,tags:[`coordination`,`consistency`],difficulty:`hard`,related:[`job-queue`],decks:[],version:1,retired:!1,distinctFrom:[`split-brain`,`leader-lease`],why:`The check must be done by the resource (the database or storage), not by the
client, because the client cannot know it was paused. ZooKeeper's zxid or
an etcd revision can serve as the token.`,type:`flip`,front:`A lock holder freezes in a long GC pause, its lease expires, another client
takes the lock, then the first one wakes up and writes. How do **fencing
tokens** stop the damage?`,back:`The lock service hands out a number that grows with every grant (33, then
34). Each write to the protected resource carries it, and the **resource
rejects any token lower than the highest it has seen**. The paused client's
write with 33 arrives after 34's and is refused.`},{id:`idempotent-consumer-crash`,topic:`coordination`,tags:[`coordination`,`queues`],difficulty:`hard`,related:[`payments`,`job-queue`],decks:[],version:1,retired:!1,distinctFrom:[`at-least-once-needs-idempotency`],why:`A side effect outside your database cannot share a transaction with the
"processed" record. Either the external system deduplicates (an idempotency
key derived from the message id), or you record the intent first and check
the provider's status before charging again.`,type:`choice`,question:`A consumer calls the payment provider to charge a card, then writes the
message id to a "processed" table, then acknowledges. It crashes after the
charge. What happens, and what fixes it?`,options:[{text:`Nothing: the message is lost, so nothing is charged twice`,correct:!1},{text:`The broker detects the crash and skips the message`,correct:!1},{text:`The message is redelivered and charged again; pass the message id as the provider's idempotency key`,correct:!0},{text:`The charge is rolled back automatically`,correct:!1}]},{id:`lamport-clock`,topic:`coordination`,tags:[`coordination`,`consistency`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`version-vectors`,`vector-clock-compare`],why:`Breaking ties by node id gives a total order that respects causality, which
is enough for things like ordering lock requests. To detect concurrent
writes, use vector clocks, which keep one counter per node.`,type:`flip`,front:`How does a **Lamport clock** work, and what can it not tell you?`,back:`Each node keeps a counter, adds one for every event, and sends it with every
message; a receiver sets its counter to max(its own, received) + 1. If event
A happened before B, A's number is lower. But a lower number does **not**
mean A happened before B: it cannot tell causally related events from
concurrent ones.`},{id:`leader-lease`,topic:`coordination`,tags:[`coordination`,`availability`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Leases depend on clocks running at about the same rate, not on synchronized
clocks: the holder gives up a little early to allow for drift. They do not
protect against a holder that pauses and wakes up after expiry still
believing it leads; that needs fencing tokens.`,type:`flip`,front:`Why does a leader hold a **lease** that expires (say after 10 s) rather
than a lock it keeps until it releases it?`,back:`If the leader crashes or is cut off, nobody has to prove it is dead: the
lease simply runs out and another node can take over. The leader renews it
well before expiry and must **stop acting as leader** as soon as it cannot,
on its own clock, be sure the lease is still valid.`},{id:`nodes-for-three-failures`,topic:`coordination`,tags:[`coordination`,`consistency`,`availability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`raft-failures-tolerated`,`odd-cluster-size`],type:`estimate`,question:`How many nodes does a consensus cluster (Raft, ZooKeeper) need to keep
working with any 3 of them down?`,answer:7,unit:`nodes`,tolerance:1.1,solution:`It needs a majority of all nodes alive. To tolerate f failures you need
2f + 1 nodes: 2 × 3 + 1 = **7 nodes**, whose majority is 4. With 6, the
majority is also 4, so only 2 may fail. Most clusters stop at 5: every extra
node joins every write.

Numbers: [Numbers to know](../docs/numbers/#how-to-estimate).`},{id:`quorum-zone-placement`,topic:`coordination`,tags:[`coordination`,`availability`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`odd-cluster-size`,`nodes-for-three-failures`],why:`Writes need 3 of 5. With 2/2/1, losing any zone leaves at least 3. With
3/1/1, losing the zone with 3 leaves only 2, and the cluster stops accepting
writes. Spread the nodes so that no zone holds more of them than the cluster
can lose.`,type:`choice`,question:`A 5-node etcd cluster spans three availability zones. Which placement keeps
it writable when any one zone goes down?`,options:[{text:`2, 2 and 1 nodes`,correct:!0},{text:`3, 1 and 1 nodes`,correct:!1},{text:`3, 2 and 0 nodes`,correct:!1},{text:`All 5 in the most reliable zone`,correct:!1}]},{id:`raft-cross-region-latency`,topic:`coordination`,tags:[`coordination`,`consistency`,`replication`,`estimation`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`raft-commit`],type:`estimate`,question:`A 3-node Raft group has its leader in US East and followers in US West
(70 ms round trip from the leader) and Europe (80 ms). About how long does
the leader take to commit a write?`,answer:70,unit:`ms`,tolerance:1.5,solution:`A commit needs a majority, 2 of 3: the leader itself plus the first follower
to store the entry. That is one round trip to the nearest follower,
**about 70 ms**, plus disk writes. The slower European follower does not
delay commits, but if US West fails, every write waits 80 ms.

Numbers: [Numbers to know](../docs/numbers/#latency).`},{id:`raft-election-timeout`,topic:`coordination`,tags:[`coordination`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`raft-term`,`raft-vote-restriction`],why:`If every follower used the same timeout, they would all become candidates
at once, each vote for itself, and no one would get a majority. The timeout
must be well above the time it takes to send a message, or elections happen
needlessly.`,type:`cloze`,text:`Raft followers wait a {{0}} election timeout (for example
150–300 ms) without hearing from a leader before starting an election, so
that usually one node times out first and wins before the others try, which
avoids repeated {{1}}.`,blanks:[[`randomized`,`random`],[`split votes`,`split vote`,`tied elections`]]},{id:`raft-vote-restriction`,topic:`coordination`,tags:[`coordination`,`consistency`,`replication`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`raft-commit`,`raft-term`],why:`A committed entry is stored on a majority, and any winner needs votes from a
majority. The two majorities overlap, so at least one voter has the entry and
refuses a candidate without it (logs are compared by last term, then
length). Every leader therefore holds all committed entries.`,type:`choice`,question:`In Raft, why can a node that missed recent committed entries not become the
leader?`,options:[{text:`The old leader picks its own successor`,correct:!1},{text:`Nodes refuse to vote for a candidate whose log is less up to date than their own, and a winner needs a majority`,correct:!0},{text:`Nodes with missing entries do not start elections`,correct:!1},{text:`The cluster waits until every node has caught up`,correct:!1}]},{id:`raft-vs-paxos`,topic:`coordination`,tags:[`coordination`,`consistency`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Both need a majority and survive f crashed nodes out of 2f + 1; neither
handles malicious nodes. Basic Paxos agrees on one value, and the
multi-value version leaves many practical details open, so Paxos
implementations differed. Raft was designed to be understandable.`,type:`choice`,question:`Raft and Paxos solve the same problem. What is the main reason Raft became
the common choice in new systems (etcd, Consul, CockroachDB)?`,options:[{text:`Raft tolerates more failures with the same number of nodes`,correct:!1},{text:`Raft needs no majority to commit`,correct:!1},{text:`Raft specifies a whole replicated log, with a strong leader, elections and membership changes, and is easier to understand`,correct:!0},{text:`Raft also tolerates nodes that lie (Byzantine faults)`,correct:!1}]},{id:`redlock-debate`,topic:`coordination`,tags:[`coordination`,`consistency`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`fencing-tokens`],why:`A common reading: a Redis lock is fine when it only avoids duplicate work
and a rare double run is harmless. When two holders would corrupt data, use
a consensus-based lock (ZooKeeper, etcd) and have the resource check fencing
tokens.`,type:`flip`,front:`Redlock takes a lock on a majority of several independent Redis servers.
Why is it debated whether it is safe?`,back:`Its safety depends on timing: bounded network delays, process pauses and
clock drift. Critics (notably Martin Kleppmann) showed how a long GC pause
or a clock jump lets two clients both believe they hold the lock, and it
gives out no fencing token for the resource to check. Its author argued
these assumptions are reasonable in practice.`},{id:`saga-orchestration-vs-choreography`,topic:`coordination`,tags:[`coordination`,`queues`],difficulty:`medium`,related:[`payments`],decks:[],version:1,retired:!1,distinctFrom:[`saga-over-2pc`,`saga-isolation`],why:`Choreography suits two or three steps; longer flows usually move to an
orchestrator or a workflow engine (Temporal, AWS Step Functions), which also
keeps the saga's state across crashes.`,type:`flip`,front:`Saga **orchestration** or **choreography**: what does each trade?`,back:`**Orchestration**: one coordinator tells each service what to do and runs
the compensations when a step fails. The flow lives in one place, easy to
follow, change and monitor, but the orchestrator is one more service to run.
**Choreography**: each service reacts to events and publishes its own. No
central piece and loose coupling, but the flow is spread across services,
hard to see and test.`},{id:`two-pc-coordinator-crash`,topic:`coordination`,tags:[`coordination`,`consistency`,`databases`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`two-phase-commit-blocking`],why:`The coordinator may have logged "commit" just before crashing, or decided
to abort, so committing or aborting alone could break atomicity. Asking
other participants helps only if one of them heard the decision. This is
the blocking problem; consensus-based commit (as in Spanner) replicates the
decision so it survives the coordinator.`,type:`choice`,question:`In two-phase commit, every participant voted yes, then the coordinator
crashed before sending its decision to anyone. What may a participant do?`,options:[{text:`Commit after a timeout, since everyone voted yes`,correct:!1},{text:`Abort after a timeout to release its locks`,correct:!1},{text:`Nothing on its own: keep its locks and wait until it learns the decision`,correct:!0},{text:`Ask a majority of participants to vote again`,correct:!1}]},{id:`vector-clock-compare`,topic:`coordination`,tags:[`coordination`,`consistency`,`replication`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`version-vectors`,`lamport-clock`],why:`One version follows another only if each of its counters is at least as
high. Here A's counter favours the first and B's the second, so neither
dominates. A write that merges them gets \`{A: 2, B: 2}\` plus one for the
node that writes it, and then follows both.`,type:`choice`,question:"Two versions of a key carry the vector clocks `{A: 2, B: 1}` and\n`{A: 1, B: 2}`. How are they related?",options:[{text:`The first is newer: it has the higher count for A`,correct:!1},{text:`The second is newer: B wrote last`,correct:!1},{text:`They are concurrent: neither write had seen the other, so both must be kept or merged`,correct:!0},{text:`They are the same write seen by two nodes`,correct:!1}]},{id:`zookeeper-etcd-uses`,topic:`coordination`,tags:[`coordination`],difficulty:`medium`,related:[`snowflake-ids`],decks:[],version:1,retired:!1,distinctFrom:[],why:`etcd limits requests to about 1.5 MB by default and suggests keeping the
database under 8 GB; ZooKeeper caps a node's data at about 1 MB and keeps
everything in memory. They coordinate the system; they are not its database.`,type:`flip`,front:`What are ZooKeeper and etcd good for, and what should you not store in
them?`,back:`Small, critical, strongly consistent data that many nodes must agree on:
**leader election, locks, configuration, membership and shard
assignments**, with watches that notify clients when it changes. Not
application data or high write rates: every write goes through one leader
and a majority, and the whole dataset is meant to stay small.`},{id:`activity-bitmaps`,topic:`data-structures`,tags:[`data-structures`,`estimation`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`hyperloglog`],type:`flip`,front:`How can you track exactly which of 100 million users were active each day,
in little memory?`,back:`A **bitmap per day**, with bit *n* set when user *n* is active: 100 million
bits is 12.5 MB. "Active on both days" is a bitwise AND, "either day" an OR,
and counts are exact, unlike HyperLogLog. It needs small, dense integer ids;
sparse ids call for compressed bitmaps such as Roaring.`},{id:`bloom-filter`,topic:`data-structures`,tags:[`data-structures`,`caching`],difficulty:`medium`,related:[`web-crawler`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`That makes it a cheap guard in front of a slow lookup: a "not present" skips
the disk or database read entirely, and a rare false positive just costs one
unnecessary read.`,type:`choice`,question:`A Bloom filter says a key "might be present" or "is definitely not present".
Which mistake can it make?`,options:[{text:`False positives: it can say "might be present" for a key never added`,correct:!0},{text:`False negatives: it can say "not present" for a key that was added`,correct:!1},{text:`Both`,correct:!1},{text:`Neither; it is exact`,correct:!1}]},{id:`bloom-filter-memory`,topic:`data-structures`,tags:[`data-structures`,`estimation`],difficulty:`medium`,related:[`web-crawler`],decks:[],version:1,retired:!1,distinctFrom:[`bloom-filter`],type:`estimate`,question:`A Bloom filter for 100 million keys with a 1% false-positive rate needs about
9.6 bits per key. How much memory is that?`,answer:120,unit:`MB`,tolerance:1.5,solution:`100,000,000 × 9.6 bits = 960,000,000 bits. ÷ 8 = 120,000,000 bytes ≈
**120 MB**. Storing the keys themselves (say 20 bytes each) would take 2 GB.
Each tenfold drop in the false-positive rate costs about 4.8 more bits per
key.

Numbers: [Numbers to know](../docs/numbers/#powers-of-two-and-ten).`},{id:`count-min-sketch`,topic:`data-structures`,tags:[`data-structures`,`streaming`],difficulty:`medium`,related:[`trending-topics`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What does a **count-min sketch** estimate, and in which direction is it
wrong?`,back:`How often each item has appeared in a stream, in fixed memory: each item
increments one counter in each of several hashed rows, and its estimate is the
**minimum** of those counters. Collisions only add, so it can **overestimate
but never underestimate**.`},{id:`cuckoo-filter`,topic:`data-structures`,tags:[`data-structures`,`caching`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`A standard Bloom filter cannot delete: clearing a key's bits may clear bits
other keys share. A cuckoo filter stores small fingerprints that can be
removed, at similar memory. A counting Bloom filter also allows deletes but
uses more memory.`,type:`choice`,question:`You need a compact "is this key in the set?" filter like a Bloom filter, but
keys must also be **deleted**. What fits?`,options:[{text:`A standard Bloom filter`,correct:!1},{text:`A cuckoo filter`,correct:!0},{text:`A HyperLogLog`,correct:!1},{text:`A count-min sketch`,correct:!1}]},{id:`geohash-neighbours`,topic:`data-structures`,tags:[`data-structures`],difficulty:`medium`,related:[`ride-matching`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Cells are a grid, and a rider near an edge is closer to the next cell's
drivers than to the far side of their own. Querying the cell and its 8
neighbours covers the area around them.`,type:`choice`,question:`To find drivers near a rider, you look up the rider's geohash cell. Why must
you also search the neighbouring cells?`,options:[{text:`Geohashes are only accurate in the northern hemisphere`,correct:!1},{text:`A driver a few metres away can be just across a cell boundary, with a different prefix`,correct:!0},{text:`Each cell holds at most one driver`,correct:!1},{text:`Neighbouring cells hold the drivers' history`,correct:!1}]},{id:`geohash-prefix`,topic:`data-structures`,tags:[`data-structures`],difficulty:`easy`,related:[`ride-matching`],decks:[],version:1,retired:!1,distinctFrom:[`geohash-neighbours`],type:`cloze`,text:`A geohash turns a latitude and longitude into a short string. Points that
share a longer {{0}} are in the same, smaller cell, so a database can
find nearby points with a {{1}} query on an ordinary index.`,blanks:[[`prefix`],[`range`,`prefix`]]},{id:`heavy-hitters-structure`,topic:`data-structures`,tags:[`data-structures`,`resilience`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`count-min-sketch`],why:`A count-min sketch estimates per-item frequencies. HyperLogLog estimates how
many distinct items there are, not how often each appears, and a Bloom filter
only answers "seen or not".`,type:`choice`,question:`Which structure estimates how many requests each of millions of IP addresses
has made, in fixed memory?`,options:[{text:`A count-min sketch`,correct:!0},{text:`A HyperLogLog`,correct:!1},{text:`A Bloom filter`,correct:!1},{text:`A trie`,correct:!1}]},{id:`hyperloglog`,topic:`data-structures`,tags:[`data-structures`,`streaming`],difficulty:`medium`,related:[`view-counting`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`You need the number of **unique** visitors per page, for billions of visits.
What data structure fits, and what does it trade?`,back:`**HyperLogLog**: it estimates the count of distinct items in about 12 KB per
counter with roughly 1% error, instead of storing every visitor id. Counters
can also be merged, e.g. hourly into daily.`},{id:`inverted-index`,topic:`data-structures`,tags:[`data-structures`,`databases`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`A query for several words intersects their lists. That is why a search
engine such as Elasticsearch answers text queries that a B-tree on the whole
column cannot.`,type:`cloze`,text:`A search engine keeps, for each word, the list of documents that contain it.
This structure is an {{0}}.`,blanks:[[`inverted index`,`inverted`]]},{id:`leaderboard-sorted-set`,topic:`data-structures`,tags:[`data-structures`,`caching`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:"A sorted set keeps members ordered by score as they change, so `ZADD`,\n`ZREVRANK` and `ZRANGE key 0 99 REV` stay fast. Sorting 10 million rows on each request\ndoes not scale.",type:`choice`,question:`A game needs a live leaderboard for 10 million players: the top 100 and any
player's rank, updated on every score. What fits best?`,options:[{text:`A Redis sorted set, with O(log n) updates and rank queries`,correct:!0},{text:"An SQL `ORDER BY score` query on every page view",correct:!1},{text:`A HyperLogLog of scores`,correct:!1},{text:`A Bloom filter of top players`,correct:!1}]},{id:`merkle-tree`,topic:`data-structures`,tags:[`data-structures`,`replication`],difficulty:`medium`,related:[`distributed-kv`],decks:[],version:1,retired:!1,distinctFrom:[`read-repair`],why:`If the roots match, the replicas agree, after exchanging one hash. If not,
they find the few differing ranges in a logarithmic number of steps. Git,
Cassandra and blockchains all use the idea.`,type:`cloze`,text:`In a {{0}}, every parent holds a hash of its children's
hashes. Two replicas compare their {{1}} hashes first and descend only
into the subtrees whose hashes differ.`,blanks:[[`Merkle tree`,`hash tree`],[`root`]]},{id:`quadtree-vs-geohash`,topic:`data-structures`,tags:[`data-structures`],difficulty:`medium`,related:[`ride-matching`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`When would you pick a quadtree over a fixed geohash grid?`,back:`When density is very uneven. A quadtree **splits a cell only when it holds
too many points**, so a city centre gets tiny cells and a desert stays one
big cell, and each lookup scans a similar number of points. A geohash grid is
simpler and works as a plain database key, but its cells are the same size
everywhere.`},{id:`skip-list`,topic:`data-structures`,tags:[`data-structures`,`databases`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What is a **skip list**, and where is it used?`,back:`A sorted linked list with extra "express" levels, each skipping over more
nodes, with node levels chosen at random. Search and insert take O(log n) on
average, like a balanced tree, but it is simpler and easier to make
concurrent. Redis sorted sets and the memtables of LevelDB and RocksDB use
one.`},{id:`top-k-heap`,topic:`data-structures`,tags:[`data-structures`,`streaming`],difficulty:`hard`,related:[`trending-topics`],decks:[],version:1,retired:!1,distinctFrom:[`count-min-sketch`],type:`flip`,front:`How do you track the top 100 hashtags in a stream with millions of distinct
tags, in bounded memory?`,back:`Count with a **count-min sketch**, and keep a **min-heap of 100** entries.
After each update, if a tag's estimated count beats the smallest in the heap,
it replaces it (or its entry is updated). The heap's root is always the
threshold to get into the top 100.`},{id:`trie-top-k`,topic:`data-structures`,tags:[`data-structures`],difficulty:`medium`,related:[`search-autocomplete`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How does a trie make autocomplete fast enough for every keystroke?`,back:`Each node is a prefix, and it stores a **precomputed list of the top
suggestions** under it. A keystroke walks to the node for the typed prefix
and returns its list, with no search. The lists are rebuilt offline from
query logs, and the hottest prefixes can be cached at the edge.`},{id:`b-tree-vs-lsm-tree`,topic:`databases`,tags:[`databases`,`storage`],difficulty:`hard`,related:[`metrics-ingest`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`LSM trees (Cassandra, RocksDB) turn random writes into sequential appends,
which is far faster on disk. They pay for it on reads, which may check several
files, and with background compaction.`,type:`choice`,question:`A service ingests millions of small writes a second and reads them rarely.
Which storage engine design suits it best?`,options:[{text:`A B-tree, updating pages in place`,correct:!1},{text:`An LSM tree, appending to a log and merging sorted files in the background`,correct:!0},{text:`A hash index kept entirely in memory`,correct:!1},{text:`Any of them; the engine does not affect write throughput`,correct:!1}]},{id:`composite-index-prefix`,topic:`databases`,tags:[`databases`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`A composite B-tree index is sorted by its first column, then the second, like
a phone book by last name then first name. It serves any **leftmost prefix**
of its columns, but not the second column alone. Some engines (Oracle,
MySQL 8, PostgreSQL 18) can skip-scan it when the first column has few
distinct values, but that is a fallback: a query on \`city\` alone wants an
index that starts with \`city\`.`,type:`choice`,question:"A table has an index on `(country, city)`. Which query **cannot** use it\nefficiently?",options:[{text:"`WHERE country = 'FR'`",correct:!1},{text:"`WHERE country = 'FR' AND city = 'Paris'`",correct:!1},{text:"`WHERE country = 'FR' ORDER BY city`",correct:!1},{text:"`WHERE city = 'Paris'`",correct:!0}]},{id:`conditional-stock-update`,topic:`databases`,tags:[`databases`,`consistency`],difficulty:`medium`,related:[`flash-sale`,`ticket-booking`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Read-then-write lets two buyers read 1 and both write 0. A conditional update
is atomic in the database: one buyer's update affects a row, the other's
affects none and gets "sold out".`,type:`choice`,question:`In a flash sale, how do you decrement stock so it never goes below zero?`,options:[{text:`Read the stock in the app, check it is above 0, then write stock − 1`,correct:!1},{text:"`UPDATE items SET stock = stock - 1 WHERE id = ? AND stock > 0`, and check the rows affected",correct:!0},{text:`Keep the count in each app server's memory`,correct:!1},{text:`Decrement a Redis counter and copy it to the database every minute`,correct:!1}]},{id:`connection-pool-size`,topic:`databases`,tags:[`databases`,`estimation`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`littles-law-concurrency`],type:`estimate`,question:`A service runs 2,000 queries/s, and each query holds a database connection
for 5 ms. On average, how many connections are busy?`,answer:10,unit:`connections`,tolerance:1.5,solution:`Little's law: busy = rate × time held. 2,000/s × 0.005 s = **10
connections**. A pool a few times that absorbs bursts; a pool of 500 adds
nothing but load on the database.

Numbers: [Numbers to know](../docs/numbers/#connections).`},{id:`connection-pooler`,topic:`databases`,tags:[`databases`,`resilience`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Each Postgres connection costs memory, and past a few hundred, throughput
drops as connections compete. A pooler hands a real connection to a client
only for the length of a transaction.`,type:`cloze`,text:`Postgres starts a process for each connection, so thousands of app instances
should share a small number of connections through a pooler such as
{{0}}.`,blanks:[[`PgBouncer`,`RDS Proxy`,`pgpool`]]},{id:`cost-of-an-index`,topic:`databases`,tags:[`databases`],difficulty:`easy`,related:[],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`An index makes reads on a column fast. What does it cost?`,back:`Every insert, update and delete must also update the index, so **writes get
slower**, and the index takes **storage and memory**. Index the columns your
queries filter and sort by, not every column.`},{id:`covering-index`,topic:`databases`,tags:[`databases`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What makes an index **covering** for a query, and why is it faster?`,back:`It contains every column the query reads, so the database answers from the
index alone and never fetches the table rows (an index-only scan). The cost is
a bigger index that every write must also update.`},{id:`denormalization`,topic:`databases`,tags:[`databases`,`sharding`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`When would you denormalize a schema, and what do you take on?`,back:`When reads dominate and joins are too slow or impossible (for example across
shards), copy the data each read needs into one row or document. You take on
**keeping the copies in sync**: every change must update all of them, and a
missed update leaves the data inconsistent. Storage also grows.`},{id:`expand-contract-migration`,topic:`databases`,tags:[`databases`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`This is expand and contract. Expanding (new nullable columns, dual writes)
is additive, so old code keeps working. The backfill fills the rows written
before the dual writes began. Reads switch only once every row has the new
shape, and the contract step drops the old column only after the last
reader of it is gone. Each step is its own deploy and can be rolled back
until the drop. A one-shot rename locks a big table and breaks every reader
of the old name at once.`,type:`choice`,question:"You need to split `full_name` into `first_name` and `last_name` on a busy\ntable, while old app versions keep reading `full_name`. Which order does it\nwith no downtime and no broken readers?",options:[{text:"Rename the column in one `ALTER TABLE`, then deploy the new code",correct:!1},{text:`Deploy code that reads the new columns, then add them`,correct:!1},{text:"Add the new columns, write both, backfill old rows, switch reads, and drop `full_name` once nothing reads it",correct:!0},{text:`Copy the table, swap the names in a transaction, and drop the old one`,correct:!1}]},{id:`low-selectivity-index`,topic:`databases`,tags:[`databases`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`cost-of-an-index`],why:`An index pays off when it narrows a query to a small fraction of the rows. A
filter matching half the table reads so many rows that a full scan is
cheaper, and the planner will usually ignore the index while every write
still pays to maintain it.`,type:`choice`,question:`Which column gains the least from a B-tree index of its own?`,options:[{text:"`email`, looked up to log users in",correct:!1},{text:'`created_at`, used for "last 7 days" range queries',correct:!1},{text:"`user_id` on an orders table, used to list one user's orders",correct:!1},{text:"`is_active`, true for about half the rows",correct:!0}]},{id:`lsm-fast-reads`,topic:`databases`,tags:[`databases`,`data-structures`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`b-tree-vs-lsm-tree`],type:`flip`,front:`A key in an LSM tree may be in any of dozens of SSTables. What keeps reads
from checking all of them?`,back:`A **Bloom filter per SSTable** skips files that cannot hold the key, a
**sparse index** finds the right block in a file in one seek, and
**compaction** keeps the number of files low. Recent data is answered from the
memtable and caches.`},{id:`lsm-write-path`,topic:`databases`,tags:[`databases`,`storage`],difficulty:`medium`,related:[`metrics-ingest`],decks:[],version:1,retired:!1,distinctFrom:[],why:`A write-ahead log alongside the memtable keeps writes safe until the flush.`,type:`cloze`,text:`An LSM tree first puts writes in an in-memory {{0}}, flushes it to
disk as immutable sorted files called {{1}},
and merges those files in the background, which is called {{2}}.`,blanks:[[`memtable`],[`SSTables`,`SSTable`,`sorted string tables`],[`compaction`]]},{id:`mvcc`,topic:`databases`,tags:[`databases`,`consistency`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How does MVCC let readers and writers avoid blocking each other, and what
does it cost?`,back:`A write creates a **new version** of the row instead of overwriting it, and
each transaction reads the versions visible in its own snapshot. So readers
never wait for writers. The cost: old versions pile up and must be cleaned up
(Postgres \`VACUUM\`), and long transactions keep them alive.`},{id:`n-plus-one-queries`,topic:`databases`,tags:[`databases`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What is the N+1 query problem, and how do you fix it?`,back:`Code loads a list with one query, then runs one more query **per item** (for
example, each post's author): 1 + N round trips. Fix it by fetching the
related rows **in one query**, with a join or \`WHERE id IN (…)\`, or a batching
loader.`},{id:`oltp-vs-olap`,topic:`databases`,tags:[`databases`,`streaming`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why not run the analytics team's big reports on the production database?`,back:`The production (OLTP) database is a **row store** tuned for many small
transactions; a report scanning millions of rows competes with users for CPU,
memory and I/O. Copy the data (by batch ETL or change data capture) into a
**column-oriented warehouse** (OLAP), which reads only the columns a query
needs and compresses them well.`},{id:`online-backfill`,topic:`databases`,tags:[`databases`,`queues`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why does a backfill of millions of rows run in small batches from a
background job, after dual writes have started, rather than as one
\`UPDATE\` before them?`,back:`One big \`UPDATE\` holds locks and floods the primary (and its replicas'
replication lag) while users are writing. Small, throttled batches leave
room for live traffic. Starting dual writes first means every row written
during the backfill already has the new shape, so the backfill only has to
cover rows written before, and it ends with nothing left behind.`},{id:`pessimistic-locking-when`,topic:`databases`,tags:[`databases`,`consistency`],difficulty:`medium`,related:[`ticket-booking`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Optimistic concurrency costs nothing until a conflict, then the loser redoes
its work. Under heavy contention most attempts lose, so waiting for a lock is
cheaper. With rare conflicts, optimistic wins because nobody waits.`,type:`choice`,question:"When does pessimistic locking (`SELECT … FOR UPDATE`) beat optimistic\nconcurrency (a version check at write time)?",options:[{text:`When conflicts are rare`,correct:!1},{text:`When many transactions fight over the same rows, so optimistic retries would keep failing`,correct:!0},{text:`When transactions are read-only`,correct:!1},{text:`When the data is spread over many shards`,correct:!1}]},{id:`random-uuid-keys`,topic:`databases`,tags:[`databases`],difficulty:`hard`,related:[`snowflake-ids`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why can random (v4) UUID primary keys make inserts slow on a large B-tree
table?`,back:`Each new key lands at a random place in the index, so inserts touch pages all
over it: more cache misses, more page splits and a bigger, fragmented index.
**Time-ordered ids** (UUIDv7, Snowflake-style) append near the end of the
index, which stays in memory.`},{id:`read-committed-anomaly`,topic:`databases`,tags:[`databases`,`consistency`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Read committed only promises that you see committed data; another transaction
can commit between your two reads. Repeatable read or snapshot isolation gives
the whole transaction one consistent view.`,type:`choice`,question:`Under **read committed** isolation, which of these can still happen inside a
single transaction?`,options:[{text:`Reading another transaction's uncommitted change (a dirty read)`,correct:!1},{text:`Reading the same row twice and getting different values (a non-repeatable read)`,correct:!0},{text:`Losing a write after the commit was acknowledged`,correct:!1},{text:`Overwriting another transaction's uncommitted write (a dirty write)`,correct:!1}]},{id:`search-indexing-bulk-requests`,topic:`databases`,tags:[`databases`,`queues`],difficulty:`medium`,related:[`search-indexing`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Flush on whichever comes first, a size or a time limit, so a quiet stream
still reaches the index within a second or two. A bulk request reports a
result per document, so retry only the ones that failed.`,type:`flip`,front:`An indexer receives thousands of changed documents a second for a search
cluster that also answers queries. Why buffer them and send bulk requests
instead of one index request per document?`,back:`Each request has a fixed cost on the cluster: a network round trip, a
thread, a write to the transaction log and a refresh to schedule. One bulk
request of a few hundred documents pays that cost once, so indexing takes a
small share of the nodes and leaves the rest for queries. The price is a
little delay: a document waits until its batch is full or a short timer
fires.`},{id:`when-relational`,topic:`databases`,tags:[`databases`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Relational databases shine at transactions, constraints and joins. Sensor
data suits a time-series or wide-column store, and session or cache data a
key-value store.`,type:`choice`,question:`Which workload most clearly calls for a relational database?`,options:[{text:`Orders, payments and stock that need multi-row transactions and ad hoc queries`,correct:!0},{text:`Billions of sensor readings written and read by device and time`,correct:!1},{text:`Session blobs looked up only by session id`,correct:!1},{text:`Cached HTML fragments with a TTL`,correct:!1}]},{id:`write-ahead-log`,topic:`databases`,tags:[`databases`,`storage`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`An append is a fast sequential write, while the actual data pages can be
updated later. Replicas often follow the same log.`,type:`cloze`,text:`Before acknowledging a commit, a database appends the change to its
{{0}} and flushes it to disk, so a crash
can be recovered by replaying it.`,blanks:[[`write-ahead log`,`WAL`,`redo log`,`commit log`]]},{id:`write-skew`,topic:`databases`,tags:[`databases`,`consistency`],difficulty:`hard`,related:[`ticket-booking`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Two doctors are on call. Each, in their own transaction, checks "at least two
are on call" and takes themselves off. Both commit, and no one is on call.
What anomaly is this, and how do you prevent it?`,back:`**Write skew**: each transaction read the same data and updated a different
row, so snapshot isolation sees no conflict. Prevent it with **serializable**
isolation, or lock the rows the decision read (\`SELECT … FOR UPDATE\`).`},{id:`base62-code-space`,topic:`estimation`,tags:[`estimation`],difficulty:`medium`,related:[`url-shortener`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A URL shortener uses 7-character codes made of a–z, A–Z and 0–9. How many
distinct codes are there?`,answer:3.5,unit:`trillion codes`,tolerance:1.5,solution:`The alphabet has 26 + 26 + 10 = 62 symbols. 62⁷ = 62 × 62 × … seven times:
62² = 3,844; 62³ ≈ 238,000; 62⁴ ≈ 14.8 million; 62⁵ ≈ 916 million;
62⁶ ≈ 56.8 billion; 62⁷ ≈ **3.5 trillion**. At 100 million new links a month
that lasts thousands of years.

Numbers: [Numbers to know](../docs/numbers/#powers-of-two-and-ten).`},{id:`bits-vs-bytes`,topic:`estimation`,tags:[`estimation`,`networking`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Mixing up Mbit and MB is the most common bandwidth mistake in an estimate, and
it is off by a factor of eight.`,type:`cloze`,text:`Network links are quoted in {{0}} per second, while file sizes are in
bytes, so a 1 Gbit/s link moves at most about 125 MB/s: divide by {{1}}.`,blanks:[[`bits`,`bit`],[`8`,`eight`]]},{id:`cache-size-for-hot-keys`,topic:`estimation`,tags:[`estimation`,`caching`],difficulty:`medium`,related:[`url-shortener`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A service stores 500 million short links. You want to cache the hottest 20%
of them, and each cache entry (key, URL and overhead) takes about 500 bytes.
How much cache memory is that?`,answer:50,unit:`GB`,tolerance:2,solution:`20% of 500 million = 100 million entries. 100,000,000 × 500 B =
50,000,000,000 B = **50 GB**. That fits in the memory of a handful of cache
nodes, with replicas on top.

Numbers: [Numbers to know](../docs/numbers/#sizes).`},{id:`config-push-fan-out-bandwidth`,topic:`estimation`,tags:[`estimation`,`replication`,`networking`],difficulty:`medium`,related:[`config-push`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A root store receives 1,000 configuration changes a second, each about 2 KB, and sends every change straight to 200 data centers. How much does the root send each second?`,answer:400,unit:`MB/s`,tolerance:2,solution:`1,000 × 200 × 2 KB = 400,000 KB ≈ **400 MB/s**, from the one place every write lands. With six intermediate nodes between, the root sends 1,000 × 6 × 2 KB = 12 MB/s, and the intermediate tier shares the 400 MB/s. A fan-out tree spreads the copying over many machines.

Numbers: [Numbers to know](../docs/numbers/#disks-and-networks).`},{id:`fanout-write-amplification`,topic:`estimation`,tags:[`estimation`,`queues`],difficulty:`easy`,related:[`news-feed`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`Users publish 5,000 posts a second, and an author has 200 followers on
average. With fan-out on write, how many feed-cache inserts per second does
that cause?`,answer:1e6,unit:`feed inserts/s`,tolerance:2,solution:`Each post is copied into every follower's feed: 5,000 × 200 =
**1,000,000 inserts/s**. A modest write rate becomes the busiest path in the
system, which is why the fan-out runs on workers behind a queue.

Numbers: [Numbers to know](../docs/numbers/#servers-and-data-stores).`},{id:`field-sizes`,topic:`estimation`,tags:[`estimation`,`databases`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`In a storage estimate, what sizes do you assume for a numeric id, a timestamp,
a UUID and a short text field?`,back:`A 64-bit id or timestamp: **8 bytes**. A UUID: **16 bytes** (36 as text). Text:
about 1 byte per character for ASCII, up to 4 in UTF-8, so a 140-character
post is about 140–560 bytes. Round each row up for indexes and overhead.`},{id:`image-feed-bandwidth`,topic:`estimation`,tags:[`estimation`,`networking`,`storage`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A photo app serves 50,000 image views a second at peak, and an image averages
200 KB. What outbound bandwidth does that need?`,answer:80,unit:`Gbit/s`,tolerance:2,solution:`50,000 × 200 KB = 10,000,000 KB = 10 GB/s. Network links are measured in
bits: 10 GB/s × 8 = **80 Gbit/s**. That is far beyond a few servers' network
cards, which is why images are served from a CDN.

Numbers: [Numbers to know](../docs/numbers/#disks-and-networks).`},{id:`littles-law-concurrency`,topic:`estimation`,tags:[`estimation`,`resilience`],difficulty:`hard`,related:[`web-crawler`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A service receives 5,000 requests/s, and each request takes 200 ms to answer.
On average, how many requests are in progress at any moment?`,answer:1e3,unit:`requests in flight`,tolerance:1.5,solution:`Little's law: in flight = arrival rate × time in the system. 5,000/s × 0.2 s =
**1,000 requests** in flight. If each holds a thread or a database connection,
that is the pool size you need, and it doubles if latency doubles.

Numbers: [Numbers to know](../docs/numbers/#connections).`},{id:`log-volume-per-day`,topic:`estimation`,tags:[`estimation`,`storage`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`1,000 servers each write 50 log lines a second, and a line averages 200 bytes.
How much log data is produced per day?`,answer:860,unit:`GB per day`,tolerance:2,solution:`1,000 × 50 × 200 B = 10,000,000 B = 10 MB/s. × 86,400 s = 864,000 MB ≈
**860 GB a day**, roughly 0.86 TB, or over 300 TB a year if all of it is
kept. Short retention and compression make that manageable.

Numbers: [Numbers to know](../docs/numbers/#seconds-in-a-day-month-and-year).`},{id:`metrics-ingest-rate`,topic:`estimation`,tags:[`estimation`],difficulty:`easy`,related:[`metrics-ingest`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`100,000 hosts each report 200 metrics every 10 seconds. How many data points
per second does the ingestion tier receive?`,answer:2e6,unit:`data points/s`,tolerance:2,solution:`Per host: 200 ÷ 10 s = 20 points/s. × 100,000 hosts = **2,000,000 points/s**.
At that rate, pre-aggregating before storage cuts the write volume a lot.

Numbers: [Numbers to know](../docs/numbers/#how-to-estimate).`},{id:`qps-from-daily-users`,topic:`estimation`,tags:[`estimation`],difficulty:`easy`,related:[`url-shortener`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`An app has 10 million daily active users, and each makes 20 requests a day.
What is the average load in requests per second?`,answer:2300,unit:`requests/s`,tolerance:2,solution:`10,000,000 × 20 = 200,000,000 requests a day. A day has 86,400 seconds, about
100,000, so 200M ÷ 86,400 ≈ **2,300 requests/s** on average. Peak is usually
2–3× the average, so plan for 5,000–7,000.

Numbers: [Numbers to know](../docs/numbers/#per-day-to-per-second).`},{id:`read-qps-from-write-ratio`,topic:`estimation`,tags:[`estimation`],difficulty:`easy`,related:[`url-shortener`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A URL shortener creates 100 million new links a month, and each link is read
100 times for every time one is created. What is the average read load?`,answer:3900,unit:`reads/s`,tolerance:2,solution:`A 30-day month is 30 × 86,400 ≈ 2.6 million seconds. Writes: 100,000,000 ÷
2,592,000 ≈ 39 a second. Reads are 100× that: 39 × 100 ≈ **3,900 reads/s**
on average, so the system is clearly read-heavy and a cache in front of the
database pays off.

Numbers: [Numbers to know](../docs/numbers/#seconds-in-a-day-month-and-year).`},{id:`read-write-ratio-first`,topic:`estimation`,tags:[`estimation`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why work out the read-to-write ratio early in a design, and what does each
answer point to?`,back:`It decides where the effort goes. **Read-heavy** (e.g. 100:1): caches, read
replicas and CDNs. **Write-heavy**: sharding for write capacity, log-structured
storage, and batching or queues to absorb bursts.`},{id:`recommendations-heavy-model-load`,topic:`estimation`,tags:[`estimation`],difficulty:`medium`,related:[`recommendations`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`1,000 feed requests a second each have 500 candidates. One machine running
the deep ranking model scores 5,000 items a second. How many machines does
scoring every candidate with it take, before any headroom?`,answer:100,unit:`machines`,tolerance:1.5,solution:`1,000 × 500 = 500,000 items a second; ÷ 5,000 = **100 machines**. If cheaper
passes leave it only the best 50 per request, it scores 50,000 a second:
10 machines, about 15 with headroom for a lost one.

Numbers: [Numbers to know](../docs/numbers/#servers-and-data-stores).`},{id:`recommendations-ranking-funnel`,topic:`estimation`,tags:[`estimation`,`caching`],difficulty:`medium`,related:[`recommendations`],decks:[],version:1,retired:!1,distinctFrom:[],why:`A ranking funnel spends each model where it pays: the distilled model rates
all 500, a mid-size network the best 150, and the deep model only the best
50. Its load falls tenfold. Caching scores per user rarely hits, because
candidates change on every visit, and parallel calls cut latency, not the
machines they need.`,type:`choice`,question:`A recommender retrieves 500 candidates per request and has a cheap
distilled model and a deep model 20 times dearer per item. What keeps the
cost and latency bounded?`,options:[{text:`Cheap passes narrow the 500 down, so the deep model scores only the last few dozen`,correct:!0},{text:`Score all 500 with the deep model and cache its scores per user`,correct:!1},{text:`Score all 500 with the cheap model only and drop the deep one`,correct:!1},{text:`Run the deep model on all 500 in parallel, so latency stays one call`,correct:!1}]},{id:`round-trip-latencies`,topic:`estimation`,tags:[`estimation`,`networking`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Both are approximate, but the ratio (hundreds of times) is the point: a
design that makes several sequential cross-continent calls per request cannot
be fast, whatever the servers do. That is why data and caches are placed close
to users.`,type:`cloze`,text:`A network round trip inside one data center takes about
{{0}}, while a round trip from
California to Europe takes about {{1}}.`,blanks:[[`0.5 ms`,`half a millisecond`,`500 µs`,`500 microseconds`],[`150 ms`,`150 milliseconds`]]},{id:`seconds-in-a-day`,topic:`estimation`,tags:[`estimation`],difficulty:`easy`,related:[],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`Rounding to 10⁵ keeps the arithmetic in powers of ten and errs on the low side
by about 15%, which is well inside the accuracy an interview estimate needs.`,type:`flip`,front:`What is the quick rule for turning "per day" into "per second"?`,back:`A day has 86,400 seconds; round it to **100,000**. So 1 million a day is about
10 a second, and 1 billion a day about 10,000 a second.`},{id:`seconds-in-a-month`,topic:`estimation`,tags:[`estimation`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`30 × 86,400 = 2,592,000 s. 100,000,000 ÷ 2,592,000 ≈ 38.6, so "about 40" is
the quick answer. Monthly figures are common in requirements (new URLs,
uploads), so this conversion comes up often.`,type:`cloze`,text:`A 30-day month has about {{0}} seconds,
so 100 million requests a month average about {{1}} requests a second.`,blanks:[[`2.6 million`,`2.5 million`,`2,600,000`,`2.6M`],[`40`,`38`,`39`]]},{id:`servers-for-peak-load`,topic:`estimation`,tags:[`estimation`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Running servers near 100% makes queues, and so latency, grow sharply; a
target utilization of 50–70% leaves room for spikes and failures.

Numbers: [Numbers to know](../docs/numbers/#servers-and-data-stores).`,type:`estimate`,question:`Peak load is 60,000 requests/s. One server handles 2,000 requests/s at most,
and you want each to run at no more than 60% of that. How many servers?`,answer:50,unit:`servers`,tolerance:1.5,solution:`Usable capacity per server: 2,000 × 0.6 = 1,200 requests/s. 60,000 ÷ 1,200 =
**50 servers**. Add a few more so that losing a machine (or a whole zone)
still leaves enough.`},{id:`slowest-operation`,topic:`estimation`,tags:[`estimation`,`networking`,`storage`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`round-trip-latencies`],why:`Approximate costs: 10,000 memory reads ≈ 1 ms, 1 MB from an SSD ≈ 1 ms or
less, a hard-drive seek ≈ 10 ms, a transatlantic round trip ≈ 150 ms. Distance
is bounded by the speed of light in fibre, so no hardware upgrade fixes it.`,type:`choice`,question:`Which of these takes the longest?`,options:[{text:`10,000 reads from main memory`,correct:!1},{text:`Reading 1 MB sequentially from an SSD`,correct:!1},{text:`One disk seek on a spinning hard drive`,correct:!1},{text:`One network round trip from California to Europe`,correct:!0}]},{id:`ssd-vs-memory-latency`,topic:`estimation`,tags:[`estimation`,`storage`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Rough numbers worth knowing: main memory about 100 ns, an SSD random read
tens to a hundred-odd microseconds, a spinning-disk seek about 10 ms. That gap
is why hot data lives in a memory cache such as Redis instead of being read
from disk on every request.`,type:`choice`,question:`About how much slower is a random 4 KB read from an SSD than a read from main
memory?`,options:[{text:`About the same; both are electronic`,correct:!1},{text:`About 10× slower`,correct:!1},{text:`About 1,000× slower (roughly 100 µs vs 100 ns)`,correct:!0},{text:`About 1,000,000× slower`,correct:!1}]},{id:`storage-for-five-years-of-posts`,topic:`estimation`,tags:[`estimation`],difficulty:`medium`,related:[`news-feed`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`Users write 100 million posts a day, 300 bytes each (text and metadata, no
media). How much storage do five years of posts need, before replication?`,answer:55,unit:`TB`,tolerance:2,solution:`100M × 300 B = 30 GB a day. × 365 ≈ 11 TB a year. × 5 ≈ **55 TB**. With three
replicas that is about 165 TB, which still fits a modest cluster.

Numbers: [Numbers to know](../docs/numbers/#sizes).`},{id:`thirty-two-bit-ids`,topic:`estimation`,tags:[`estimation`,`databases`],difficulty:`medium`,related:[`snowflake-ids`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why do large tables use 64-bit ids instead of a 32-bit integer column?`,back:`A signed 32-bit integer tops out at about **2.1 billion** (2³¹), and an
unsigned one at about 4.3 billion (2³²). A busy table of events, messages or
likes can pass that in months, and changing the type of a primary key on a
huge table is a painful migration. 2⁶³ is about 9.2 × 10¹⁸, which never runs
out.`},{id:`video-upload-storage-per-day`,topic:`estimation`,tags:[`estimation`,`storage`],difficulty:`easy`,related:[`video-streaming`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`Users upload 500 hours of video every minute. After transcoding, all the
resolutions of one hour take about 1 GB in total. How much new storage is
needed per day?`,answer:720,unit:`TB per day`,tolerance:2,solution:`A day has 1,440 minutes: 500 × 1,440 = 720,000 hours of video a day.
× 1 GB = 720,000 GB = **720 TB a day**, before replication. That is about
260 PB a year, which is why cheaper storage tiers for old videos matter.

Numbers: [Numbers to know](../docs/numbers/#sizes).`},{id:`anycast`,topic:`networking`,tags:[`networking`,`availability`],difficulty:`medium`,related:[`cdn-tiered-cache`],decks:[],version:1,retired:!1,distinctFrom:[],why:`The catch: a routing change can move a client to another site mid-connection,
so anycast suits short requests and UDP better than long-lived TCP sessions.`,type:`flip`,front:`How does **anycast** send each user to a nearby server, and where is it used?`,back:`Many locations announce the **same IP address** over BGP, and the internet's
routers deliver each packet to the closest one in routing terms. CDNs, public
DNS resolvers and DDoS protection use it: users reach a nearby site, and a
failed site simply stops announcing the address.`},{id:`cdn-helps-on-miss`,topic:`networking`,tags:[`networking`,`caching`],difficulty:`hard`,related:[`cdn-tiered-cache`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Handshakes cost several round trips. Doing them over a 10 ms hop to the edge
instead of a 150 ms hop to the origin saves most of that, and the edge's
connection to the origin is already open.`,type:`choice`,question:`A user far from your origin requests a page the CDN has not cached. Why can
the CDN still make it faster than going to the origin directly?`,options:[{text:`The edge does the TCP and TLS handshakes near the user and reaches the origin over warm, reused connections`,correct:!0},{text:`Light travels faster on CDN fibre than on public networks`,correct:!1},{text:`The edge serves the page from the browser's cache`,correct:!1},{text:`The CDN skips the origin and builds the page itself`,correct:!1}]},{id:`connection-draining`,topic:`networking`,tags:[`networking`,`availability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Draining (deregistration delay) keeps open requests and connections alive for
a bounded time while new traffic goes elsewhere. Long-lived connections such
as WebSockets need a reconnect plan, because draining cannot wait forever.`,type:`choice`,question:`You are about to take a server out of the load balancer for a deploy. What
should happen first so no user sees an error?`,options:[{text:`Kill the process; clients will retry`,correct:!1},{text:`Stop sending it new requests and let in-flight requests finish (draining)`,correct:!0},{text:`Lower the DNS TTL to zero`,correct:!1},{text:`Restart the load balancer`,correct:!1}]},{id:`connection-reuse`,topic:`networking`,tags:[`networking`,`resilience`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why do services keep **persistent, pooled connections** to each other instead
of opening one per request?`,back:`Every new connection costs handshake round trips, TLS CPU work and a slow
start while TCP ramps up. Reusing warm connections removes that from each
request. The pool needs a size limit and timeouts, so a slow dependency
cannot exhaust it.`},{id:`dns-resolution-path`,topic:`networking`,tags:[`networking`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Each answer is cached for its TTL, so most lookups never leave the resolver.`,type:`cloze`,text:`On a cache miss, a recursive DNS resolver asks the {{0}} servers, then the
{{1}} servers (such as \`.com\`), and finally
the domain's {{2}} name servers.`,blanks:[[`root`],[`TLD`,`top-level domain`,`top level domain`],[`authoritative`]]},{id:`dns-ttl-tradeoff`,topic:`networking`,tags:[`networking`,`availability`],difficulty:`medium`,related:[],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What do you trade when you lower a DNS record's TTL from an hour to 30 seconds?`,back:`**Faster failover** (clients move to a new address within about 30 s) for
**more DNS queries** and a little more latency on cache misses. Some resolvers
also ignore very short TTLs, so failover is never instant.`},{id:`geodns-limits`,topic:`networking`,tags:[`networking`,`availability`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`GeoDNS answers each lookup with the address of the nearest region. What are
its limits?`,back:`It sees the **resolver's** location, not the user's (unless the resolver
passes the client subnet), so a user on a distant public resolver can be sent
to the wrong region. Answers are **cached for the TTL**, so moving users away
from a failed region takes at least that long.`},{id:`handshake-round-trips`,topic:`networking`,tags:[`networking`,`realtime`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`TLS 1.2 needed two round trips of its own, so three in total. With session
resumption, TLS 1.3 and QUIC can even send data in the first flight (0-RTT),
at the cost of replay risk for that data.`,type:`cloze`,text:`Before a client can send its first HTTPS request, a TCP handshake plus a
TLS 1.3 handshake cost {{0}} round trips. QUIC (HTTP/3) combines them into
{{1}}.`,blanks:[[`2`,`two`],[`1`,`one`]]},{id:`http3-head-of-line`,topic:`networking`,tags:[`networking`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`HTTP/2 multiplexes many streams over one TCP connection, but TCP delivers
bytes in order, so a lost packet blocks all of them until it is resent. QUIC
runs over UDP with independent streams. HTTP/1.1 had the one-request limit,
and HTTP/2 already compresses headers.`,type:`choice`,question:`Which problem does HTTP/3 (over QUIC) fix that HTTP/2 still has?`,options:[{text:`Only one request at a time per connection`,correct:!1},{text:`No compression of headers`,correct:!1},{text:`One lost packet stalls every stream on the connection (TCP head-of-line blocking)`,correct:!0},{text:`Traffic is not encrypted by default`,correct:!1}]},{id:`l4-vs-l7-load-balancer`,topic:`networking`,tags:[`networking`,`api-design`],difficulty:`easy`,related:[],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`Routing by URL path needs the HTTP request, which only a layer 7 load balancer
reads. Layer 4 sees IP addresses and ports, and DNS only picks an address.`,type:`choice`,question:"You need to send `/api/*` requests to one pool of servers and `/static/*` to\nanother. Which load balancer can do this?",options:[{text:`A layer 4 (TCP) load balancer`,correct:!1},{text:`A layer 7 (HTTP) load balancer`,correct:!0},{text:`DNS round robin`,correct:!1},{text:`Either layer 4 or layer 7; both see the path`,correct:!1}]},{id:`least-connections`,topic:`networking`,tags:[`networking`,`realtime`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`When would you pick **least connections** over round robin for a load
balancer?`,back:`When requests differ a lot in how long they take, or connections are
long-lived (WebSockets, streaming). Round robin hands out equal counts, so a
server stuck with slow work keeps getting more; least connections sends new
work to the server that is least busy now.`},{id:`new-connection-latency`,topic:`networking`,tags:[`networking`,`estimation`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A user is 150 ms (round trip) from your only data center. Over a new
connection (TCP plus TLS 1.3), how long until the response to the first
request arrives, ignoring server time?`,answer:450,unit:`ms`,tolerance:1.5,solution:`TCP handshake: 1 round trip. TLS 1.3 handshake: 1 round trip. The request and
its response: 1 round trip. 3 × 150 ms = **450 ms**. Terminating connections
at a nearby edge and reusing connections removes most of it.

Numbers: [Numbers to know](../docs/numbers/#latency).`},{id:`reverse-proxy-roles`,topic:`networking`,tags:[`networking`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why put a reverse proxy (such as nginx or Envoy) in front of your app servers?`,back:`It takes on the shared jobs: **TLS termination, load balancing, compression,
caching, rate limiting and buffering slow clients**, and it hides the internal
servers behind one address. The app servers only run application logic.`},{id:`service-discovery`,topic:`networking`,tags:[`networking`,`availability`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Instances register (or are registered by the platform) and are removed when
health checks fail. Callers, or a load balancer in front of them, read the
registry, so the list stays current without redeploying anything.`,type:`choice`,question:`Service instances start and stop every few minutes as they autoscale. How do
callers find the healthy ones?`,options:[{text:`A list of IP addresses in each caller's config file`,correct:!1},{text:`DNS records with a one-day TTL`,correct:!1},{text:`A service registry fed by health checks (e.g. Consul, Kubernetes endpoints)`,correct:!0},{text:`Broadcasting a request to the whole subnet`,correct:!1}]},{id:`sticky-sessions`,topic:`networking`,tags:[`networking`,`availability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`The usual alternative is stateless servers with sessions in a shared store
(such as Redis) or in a signed token, so any server can take any request and
servers can be added or removed freely.`,type:`choice`,question:`A load balancer uses sticky sessions, pinning each user to one server that
keeps their session in memory. What is the main drawback?`,options:[{text:`Every request needs an extra DNS lookup`,correct:!1},{text:`Load can become uneven, and a server's crash logs out all of its users`,correct:!0},{text:`Servers can no longer use TLS`,correct:!1},{text:`It only works with layer 4 load balancers`,correct:!1}]},{id:`tls-termination`,topic:`networking`,tags:[`networking`,`api-design`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What do you gain, and what do you give up, by terminating TLS at the load
balancer?`,back:`**Gain**: the load balancer can read HTTP and route by path or header,
certificates live in one place, and app servers skip the encryption work.
**Give up**: traffic behind the load balancer is plaintext unless you
re-encrypt it to the backends, which security rules often require.`},{id:`average-hides-the-tail`,topic:`observability`,tags:[`observability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`fan-out-tail-latency`],why:`98 requests at 10 ms and 2 at 2 s average about 50 ms, yet one in fifty
users waits 2 seconds, and a heavy user making dozens of calls hits that
often. Track p50, p95 and p99 (or p99.9 for large fan-outs) instead.`,type:`choice`,question:`An endpoint's average latency is a steady 50 ms. Why might users still
complain that it is slow?`,options:[{text:`The average hides the tail: 2% of requests taking 2 s barely moves it`,correct:!0},{text:`Averages are always measured on the server, not the client`,correct:!1},{text:`50 ms is too slow for any endpoint`,correct:!1},{text:`The average counts failed requests twice`,correct:!1}]},{id:`averaging-percentiles`,topic:`observability`,tags:[`observability`,`estimation`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Percentiles do not add up or average: the answer depends on how many
requests each server took and how its latencies are spread. It lies
somewhere between 100 and 900 ms. Bucket counts of histograms can be summed
across servers, so record histograms and compute percentiles afterwards.`,type:`choice`,question:`Three servers behind a load balancer report p99 latencies of 100 ms, 200 ms
and 900 ms. What is the p99 for the whole service?`,options:[{text:`400 ms, their average`,correct:!1},{text:`900 ms, the slowest`,correct:!1},{text:`200 ms, the median`,correct:!1},{text:`It cannot be computed from these numbers: merge the servers' latency histograms instead`,correct:!0}]},{id:`burn-rate-alerts`,topic:`observability`,tags:[`observability`,`availability`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`A fixed threshold pages for short blips that cost little budget and misses
a slow leak that spends it all by the end of the month. Tying alerts to the
budget makes them track what users actually lose.`,type:`flip`,front:`Why alert on the error budget's **burn rate** over two windows rather than
on "error rate above 1% for 5 minutes"?`,back:`Burn rate is how fast the budget is spent: 1 uses it up exactly at the end
of the SLO window. **Page on fast burns** (14.4× over 1 hour spends 2% of a
30-day budget) and open a ticket for slow ones (1× over 3 days). Each alert
also needs a short window (5 minutes for the 1-hour one) to agree, so it
stops firing soon after the problem ends.`},{id:`burn-rate-time-left`,topic:`observability`,tags:[`observability`,`availability`,`estimation`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`burn-rate-alerts`,`error-budget`],type:`estimate`,question:`A service has a 99.9% SLO over 30 days. A bad deploy makes 1.44% of
requests fail and stays out. If nothing changes, how long until the whole
month's error budget is gone?`,answer:50,unit:`hours`,tolerance:1.5,solution:`The budget is 0.1% failures. 1.44% ÷ 0.1% = a burn rate of 14.4. The budget
lasts 30 days ÷ 14.4 ≈ 2.1 days ≈ **50 hours**. That is why 14.4× is the
classic paging threshold: one hour of it spends 2% of the month's budget.

Numbers: [Numbers to know](../docs/numbers/#availability-nines).`},{id:`context-propagation`,topic:`observability`,tags:[`observability`,`queues`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`trace-and-span-ids`],why:`Every hop must carry the trace id and parent span id: HTTP and gRPC headers,
and message headers or attributes for queues. Instrumentation libraries
(OpenTelemetry) do it for supported clients; hand-made HTTP clients and
queue producers are where the chain usually breaks.`,type:`choice`,question:`Service A calls B over HTTP and also sends it jobs through a queue, but B's
spans show up as separate traces instead of under A's. What is the likely
cause?`,options:[{text:`The clocks of A and B are out of sync`,correct:!1},{text:`B's sampling rate is too low`,correct:!1},{text:"A does not pass the trace context (such as the W3C `traceparent` header) with its calls and messages",correct:!0},{text:`B writes its logs as plain text`,correct:!1}]},{id:`fan-out-tail-latency`,topic:`observability`,tags:[`observability`,`estimation`,`resilience`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A page calls 100 backend servers in parallel and waits for all of them. Each
server answers in over 1 second for 1% of its requests (its p99 is 1 s). What
share of page loads take over 1 second?`,answer:63,unit:`percent of page loads`,tolerance:1.3,solution:`A page is fast only if all 100 calls are: 0.99^100 ≈ 0.37. So 1 − 0.37 ≈
**63% of page loads** are slow. A backend's p99 becomes the page's typical
case, which is why tail percentiles, not averages, matter for services that
fan out.

Numbers: [Numbers to know](../docs/numbers/#how-to-estimate).`},{id:`four-nines-weekly-window`,topic:`observability`,tags:[`observability`,`availability`,`estimation`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`three-nines-downtime`,`four-nines-per-year`,`three-and-a-half-nines`],type:`estimate`,question:`A team measures its 99.99% SLO over a rolling 7-day window. How much total
outage fits in one window?`,answer:1,unit:`minutes`,tolerance:1.5,solution:`7 × 24 × 60 = 10,080 minutes. 0.01% of that is 10,080 × 0.0001 ≈ **1
minute**. A single failover that takes longer breaks the SLO, so four nines
needs automatic recovery, not a person paged to fix it.

Numbers: [Numbers to know](../docs/numbers/#availability-nines).`},{id:`head-vs-tail-sampling`,topic:`observability`,tags:[`observability`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`context-propagation`],why:`A common mix: head-sample a small share for an unbiased baseline, and
tail-sample in collectors (such as the OpenTelemetry Collector) to keep the
interesting traces.`,type:`flip`,front:`Head-based or tail-based trace sampling: what does each trade?`,back:`**Head**: decide at the first service (keep 1%) and pass the decision along.
Cheap and simple, but it keeps a random 1%, mostly ordinary requests, and
misses most rare errors and slow requests. **Tail**: decide once the trace is
complete, keeping every error and slow trace. It must buffer all spans of
every trace in collectors until then, and route each trace's spans to the
same collector.`},{id:`latency-histograms`,topic:`observability`,tags:[`observability`],difficulty:`medium`,related:[`metrics-ingest`],decks:[],version:1,retired:!1,distinctFrom:[`averaging-percentiles`],why:`Put bucket edges near the SLO threshold (an edge at exactly 300 ms makes
"share under 300 ms" exact), or use exponential histograms, which keep the
relative error small at every scale.`,type:`flip`,front:`Why record latency as a **histogram** (counts per bucket) rather than as a
p99 each server computes for itself?`,back:`Bucket counts add up across servers, regions and time, so any percentile
can be computed afterwards for the whole fleet, one endpoint or any window.
A percentile computed on each server cannot be combined. The cost is
precision: an answer is only as exact as the bucket edges around it.`},{id:`metric-cardinality`,topic:`observability`,tags:[`observability`],difficulty:`medium`,related:[`metrics-ingest`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Every distinct combination of label values is a separate time series. A few
status codes × methods × regions make hundreds; millions of users make
millions, each with its own memory and index cost. Keep unbounded values
(user ids, request ids, full URLs) in logs and traces.`,type:`choice`,question:"Which label on a `http_requests_total` counter is most likely to overload\nthe metrics database?",options:[{text:"`status_code`",correct:!1},{text:"`method`",correct:!1},{text:"`user_id`",correct:!0},{text:"`region`",correct:!1}]},{id:`metrics-logs-traces`,topic:`observability`,tags:[`observability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`They cost differently: a metric costs the same at 10 or 10,000 requests a
second, while logs and traces grow with traffic, so they are often sampled.
Sharing a trace id across all three lets you jump between them.`,type:`flip`,front:`Metrics, logs and traces: what question does each answer best?`,back:`**Metrics** (cheap numbers over time): *is* something wrong, and how much?
They drive dashboards and alerts. **Traces** (one request across services):
*where* is it slow or failing? **Logs** (detailed events): *why* did this
request fail? A typical investigation goes alert → trace → logs.`},{id:`red-and-use`,topic:`observability`,tags:[`observability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`RED describes what users feel; USE explains why: a disk at 100% utilization
with a growing queue (saturation) is the cause behind rising durations. The
two together cover most dashboards.`,type:`cloze`,text:`For every service, the RED method tracks the {{0}}
of requests, the {{1}} and their
{{2}}. For resources like CPUs, disks and pools, the USE method
tracks utilization, saturation and errors.`,blanks:[[`rate`,`request rate`,`requests`],[`errors`,`error rate`,`failures`],[`duration`,`latency`]]},{id:`sli-slo-sla`,topic:`observability`,tags:[`observability`,`availability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`error-budget`],why:`Good SLIs measure what users see, ideally at the load balancer or client,
not CPU or memory. The gap between the SLO and 100% is the error budget.`,type:`flip`,front:`How do an SLI, an SLO and an SLA relate?`,back:`An **SLI** is a measurement: the share of requests that succeeded within
300 ms. An **SLO** is the internal target for it: 99.9% over 30 days. An
**SLA** is a contract with customers, with refunds or penalties when broken.
The SLA is set looser than the SLO, so the team reacts before money is at
stake.`},{id:`slo-not-100`,topic:`observability`,tags:[`observability`,`availability`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`A user on mobile data sees far more failures from their own connection than
from a 99.99% service. A 100% target makes every deploy, failover and
experiment a violation, so the team either stops shipping or ignores the
SLO. Pick the lowest target users are happy with.`,type:`choice`,question:`Why do teams avoid setting an SLO of 100%?`,options:[{text:`Monitoring tools cannot measure 100%`,correct:!1},{text:`Users cannot tell it from 99.99% through their own networks, and it leaves no budget for changes`,correct:!0},{text:`SLAs forbid it`,correct:!1},{text:`100% is impossible to compute over a month`,correct:!1}]},{id:`structured-logging`,topic:`observability`,tags:[`observability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Structure does not make logs cheap: log volume grows with traffic, so keep
debug logs off or sampled in production, and never log secrets, tokens or
passwords; redact them in the logging library.`,type:`flip`,front:"Why write logs as structured events (JSON fields such as `user_id`,\n`trace_id`, `duration_ms`) rather than free-text lines?",back:`Fields can be filtered and aggregated directly ("errors for this customer in
the last hour, by endpoint") instead of parsed with fragile regular
expressions that break when a message is reworded. A \`trace_id\` field links
each line to its trace.`},{id:`synthetic-vs-real-user`,topic:`observability`,tags:[`observability`,`availability`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Synthetic checks run scripted paths from fixed places, so they see only what
they were set up to see; they shine at catching an outage when no users are
around, such as at night or in a new region. Real-user monitoring sees real
devices and networks, but needs traffic and is noisier.`,type:`choice`,question:`Pages are slow only for users on mobile networks in one country. Which
monitoring is most likely to catch it?`,options:[{text:`Synthetic checks that load the page every minute from three cloud regions`,correct:!1},{text:`Real-user monitoring, which measures page loads in the users' own browsers`,correct:!0},{text:`CPU metrics of the web servers`,correct:!1},{text:`A health check on the load balancer`,correct:!1}]},{id:`three-and-a-half-nines`,topic:`observability`,tags:[`observability`,`availability`,`estimation`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`three-nines-downtime`,`four-nines-per-year`],type:`estimate`,question:`An SLO of 99.95% availability over a 30-day window: how many minutes of
total outage does its error budget hold?`,answer:22,unit:`minutes per month`,tolerance:1.5,solution:`30 × 24 × 60 = 43,200 minutes. The budget is 0.05% of that: 43,200 × 0.0005
= **21.6 minutes**. Half of 99.9%'s 43 minutes, and five times 99.99%'s
4.3 minutes. One slow rollback can spend all of it.

Numbers: [Numbers to know](../docs/numbers/#availability-nines).`},{id:`trace-and-span-ids`,topic:`observability`,tags:[`observability`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`A span covers one unit of work (an HTTP call, a query) with its start,
duration and attributes. Laid out as a tree on a timeline, the spans show
where the time went and which calls ran in sequence that could run in
parallel.`,type:`cloze`,text:`All the spans of one request share a {{0}}. Each span has
its own {{1}} and records its {{2}}'s, which
is how the tracing system rebuilds the call tree.`,blanks:[[`trace id`,`trace ID`],[`span id`,`span ID`],[`parent`,`parent span`]]},{id:`at-least-once-needs-idempotency`,topic:`queues`,tags:[`queues`,`resilience`],difficulty:`medium`,related:[`job-queue`,`payments`,`web-crawler`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`Redelivery happens whenever a consumer crashes after doing the work but before
acknowledging the message. Exactly-once delivery across a network is not
achievable; exactly-once *effect* is, through idempotency.`,type:`flip`,front:`Your queue delivers **at least once**. What must every consumer do?`,back:`Be **idempotent**: processing the same message twice must have the same effect
as once. Typically, store the message id (or an idempotency key) with the
result in the same transaction, and skip ids already seen.`},{id:`backlog-drain-time`,topic:`queues`,tags:[`queues`,`estimation`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`After an outage, a queue holds 1.8 million messages. Consumers process 2,000
a second, while producers keep adding 1,500 a second. How long until the
backlog is gone?`,answer:60,unit:`minutes`,tolerance:1.5,solution:`The backlog shrinks by 2,000 − 1,500 = 500 messages a second. 1,800,000 ÷
500 = 3,600 s = **60 minutes**. Only the spare capacity drains a backlog, so
adding consumers for the recovery shortens it a lot.

Numbers: [Numbers to know](../docs/numbers/#how-to-estimate).`},{id:`backpressure`,topic:`queues`,tags:[`queues`,`resilience`],difficulty:`medium`,related:[`job-queue`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What is **backpressure**, and why is an unbounded queue not a substitute for
it?`,back:`Backpressure is a signal from a component that is falling behind telling
upstream to **slow down**: a bounded queue that blocks or rejects, a 429, a
paused read. An unbounded queue just hides the overload until memory runs out
or messages wait so long they are useless.`},{id:`celebrity-fanout`,topic:`queues`,tags:[`queues`,`caching`],difficulty:`medium`,related:[`news-feed`],decks:[],version:1,retired:!1,distinctFrom:[],why:`This hybrid keeps fan-out on write for ordinary accounts (fast reads) and
fan-out on read for the few huge ones, which would otherwise create tens of
millions of writes per post.`,type:`choice`,question:`Feeds are built by fan-out on write. A celebrity with 50 million followers
posts. What do large feed systems do?`,options:[{text:`Write the post into all 50 million feeds as fast as possible`,correct:!1},{text:`Skip fan-out for celebrities and merge their recent posts into each feed when it is read`,correct:!0},{text:`Shard the celebrity's followers across more queues`,correct:!1},{text:`Rate-limit how often celebrities may post`,correct:!1}]},{id:`claim-check`,topic:`queues`,tags:[`queues`,`storage`],difficulty:`easy`,related:[`video-streaming`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`A job needs a 200 MB video. Why not put the file in the queue message?`,back:`Brokers are built for small messages (SQS and Kafka default to about 1 MB;
some allow more), and large ones slow everything down. Store the file in **object
storage** and send only its key (the **claim check**); the consumer fetches
the bytes itself.`},{id:`competing-consumers`,topic:`queues`,tags:[`queues`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`It scales throughput by adding workers, and a crashed worker's messages go
back to the others.`,type:`cloze`,text:`Several workers pulling from one queue, so that each message is handled by
only one of them, is the {{0}} pattern.`,blanks:[[`competing consumers`,`competing consumer`]]},{id:`dead-letter-queue`,topic:`queues`,tags:[`queues`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Retrying a "poison" message forever wastes work and, in an ordered queue,
blocks everything behind it. A dead-letter queue keeps it safe for a human or
a repair job, and an alert on that queue's size tells you it happened.`,type:`choice`,question:`One message makes the consumer fail every time it is processed. What should
happen to it?`,options:[{text:`Retry it forever until it succeeds`,correct:!1},{text:`After a few attempts, move it to a dead-letter queue for inspection`,correct:!0},{text:`Delete it silently`,correct:!1},{text:`Stop the consumer until someone fixes it`,correct:!1}]},{id:`delayed-retries`,topic:`queues`,tags:[`queues`,`resilience`],difficulty:`medium`,related:[`notification-fanout`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`A consumer's call to a provider fails. How do you retry it later without
blocking the messages behind it?`,back:`Do not sleep in the consumer. Republish the message with a delay (delayed
delivery, or a chain of retry queues with growing delays) and acknowledge the
original. After the last retry, send it to a dead-letter queue.`},{id:`distributed-cron-scheduler-only-enqueues`,topic:`queues`,tags:[`queues`,`availability`],difficulty:`medium`,related:[`distributed-cron`],decks:[],version:1,retired:!1,distinctFrom:[],why:`A box that both schedules and runs everything has to grow with the scripts,
and losing it stops every script and every run in progress at once.`,type:`flip`,front:`In a distributed cron, why should the scheduler only **enqueue** due runs
instead of executing the scripts itself?`,back:`Running scripts takes CPU and memory for minutes or hours; scheduling takes
almost nothing. If the scheduler only records and enqueues each run, it
stays small and is never too busy to fire the next minute, a standby can
take over in seconds without killing any runs, and the scripts scale on a
worker pool sized for them.`},{id:`fanout-write-vs-read`,topic:`queues`,tags:[`queues`,`caching`],difficulty:`medium`,related:[`news-feed`],decks:[],version:1,retired:!1,distinctFrom:[`celebrity-fanout`],type:`flip`,front:`Fan-out on write versus fan-out on read for a feed: what does each cost?`,back:`**On write**: each post is copied into every follower's precomputed feed, so
reads are one cheap lookup, but writes multiply by the follower count and use
storage. **On read**: posting is one write, but every feed read gathers and
merges posts from everyone the user follows. Read-heavy feeds favour write.`},{id:`log-vs-queue`,topic:`queues`,tags:[`queues`,`streaming`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`A log keeps messages after they are read, and each consumer group tracks its
own position, so new readers and replays are free. A queue deletes a message
once it is handled, and offers per-message features like delays and
visibility timeouts.`,type:`choice`,question:`When does a log like Kafka fit better than a queue like SQS or RabbitMQ?`,options:[{text:`Several services read the same events independently, and you may want to replay history`,correct:!0},{text:`Each job must be done once by any one of many workers`,correct:!1},{text:`Individual messages need delays and priorities`,correct:!1},{text:`Throughput is a few messages a minute`,correct:!1}]},{id:`media-processing-separate-pools`,topic:`queues`,tags:[`queues`,`estimation`],difficulty:`medium`,related:[`media-processing`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Thumbnails take 50 ms each and document previews 500 ms. Why give each
transformation its own worker pool behind the queue?`,back:`Each pool is **sized and scaled from its own rate and cost per job**, and a
backlog of slow previews cannot delay cheap thumbnails. In one shared pool,
thumbnails wait behind document conversions, and no single size fits both
loads.`},{id:`media-processing-upload-never-waits`,topic:`queues`,tags:[`queues`,`storage`],difficulty:`easy`,related:[`media-processing`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Rendering inside the request makes every upload pay for the slowest
transformation, and a busy or failing worker pool then slows or fails
uploads. Store the original, enqueue a job and answer; workers fill in the
thumbnail a moment later. Answering before the bytes are stored can lose the
file.`,type:`choice`,question:`Users upload files that each need a thumbnail and a document preview. When
should the upload request answer?`,options:[{text:`After the thumbnail is rendered, so the file list never shows a placeholder`,correct:!1},{text:`After the thumbnail and the preview are both rendered`,correct:!1},{text:`Once the original is stored durably and a processing job is enqueued`,correct:!0},{text:`As soon as the bytes arrive, before they are stored`,correct:!1}]},{id:`per-key-ordering`,topic:`queues`,tags:[`queues`,`streaming`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Ordering only matters within an account, so you get order there and
parallelism across accounts. Kafka partition keys and SQS FIFO message groups
both work this way.`,type:`choice`,question:`Events for each bank account must be processed in order, but the total volume
needs hundreds of consumers. What do you do?`,options:[{text:`Use a single consumer for everything`,correct:!1},{text:`Partition by account id, so each account's events go to one partition or message group, handled in order`,correct:!0},{text:`Let consumers sort events by timestamp after reading`,correct:!1},{text:`Give up ordering and process events in parallel`,correct:!1}]},{id:`queue-load-levelling`,topic:`queues`,tags:[`queues`,`resilience`],difficulty:`easy`,related:[`notification-fanout`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why put a queue between a bursty producer and a slower consumer?`,back:`The queue **absorbs bursts**: producers hand off work and return at once, and
consumers work through it at their own steady pace, so the consumer is sized
for the average load rather than the peak. The price is delay, and you must
watch the backlog so it does not grow without end.`},{id:`queue-vs-pub-sub`,topic:`queues`,tags:[`queues`,`realtime`],difficulty:`easy`,related:[`notification-fanout`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`A work queue spreads messages among competing workers of one service.
Pub/sub delivers each event to every subscriber, so new services can be added
without changing the publisher.`,type:`choice`,question:`An "order placed" event must reach the email service, the analytics service
and the warehouse service. Which messaging model fits?`,options:[{text:`A work queue: each message goes to exactly one consumer`,correct:!1},{text:`Pub/sub: each subscribing service gets its own copy`,correct:!0},{text:`A single shared database table that every service polls`,correct:!1},{text:`Direct HTTP calls from the order service to all three`,correct:!1}]},{id:`scale-on-message-age`,topic:`queues`,tags:[`queues`,`availability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Message age measures what users feel: how long work waits. Worker CPU can be
low while workers wait on slow downstream calls, so it can miss a growing
backlog.`,type:`choice`,question:`Which metric best tells you a worker fleet should scale up?`,options:[{text:`CPU usage on the message broker`,correct:!1},{text:`The age of the oldest message, or the backlog per worker`,correct:!0},{text:`The number of producers`,correct:!1},{text:`The average message size`,correct:!1}]},{id:`separate-priority-queues`,topic:`queues`,tags:[`queues`],difficulty:`easy`,related:[`notification-fanout`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Password-reset emails wait behind a 10-million-message newsletter in the same
queue. How do you fix it?`,back:`Use **separate queues per priority** with their own consumers (or weighted
polling that favours urgent ones), so bulk work cannot delay urgent work. A
single queue is first in, first out, whatever the message's importance.`},{id:`store-before-fanout`,topic:`queues`,tags:[`queues`,`consistency`],difficulty:`medium`,related:[`news-feed`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why must a new post be stored durably **before** its fan-out is queued?`,back:`If fan-out runs first and anything fails, the post is lost while some feeds
point to it. Stored first, the post is the source of truth: fan-out can be
retried from it at any time, and every feed entry refers to a post that
exists.`},{id:`visibility-timeout`,topic:`queues`,tags:[`queues`,`resilience`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Set the timeout longer than processing normally takes, or extend it while
working, or slow messages will be processed twice in parallel.`,type:`cloze`,text:`In SQS, a message a consumer has received is hidden from other consumers for
the {{0}}. If the consumer does not delete it before that
ends, the message becomes visible and is {{1}}.`,blanks:[[`visibility timeout`],[`redelivered`,`delivered again`,`retried`]]},{id:`workers-needed`,topic:`queues`,tags:[`queues`,`estimation`],difficulty:`easy`,related:[`notification-fanout`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`3,000 messages arrive per second, and each takes a worker 50 ms to process,
one at a time. How many workers keep up?`,answer:150,unit:`workers`,tolerance:1.5,solution:`One worker handles 1 ÷ 0.05 s = 20 messages/s. 3,000 ÷ 20 = **150
workers**, or 3,000 × 0.05 = 150 by Little's law. Add headroom for peaks and
slow calls.

Numbers: [Numbers to know](../docs/numbers/#how-to-estimate).`},{id:`ack-after-store`,topic:`realtime`,tags:[`realtime`,`consistency`],difficulty:`medium`,related:[`chat`,`collaborative-docs`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`When should a chat server acknowledge a message to its sender?`,back:`After the message is **durably stored**, and before delivering it. The ack is
a promise that the message will not be lost. Delivery to the recipient (over
their connection or by push) happens afterwards, and can be retried from the
store if it fails.`},{id:`delivery-receipts`,topic:`realtime`,tags:[`realtime`],difficulty:`easy`,related:[`chat`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Each tick is a separate small event flowing back to the sender, so receipts
multiply message traffic; large groups often aggregate or limit them.`,type:`cloze`,text:`Chat apps show "sent" when the {{0}} has stored a message, "delivered"
when it reached the recipient's {{1}}, and "read" when the
recipient opened it.`,blanks:[[`server`],[`device`,`phone`,`client`]]},{id:`long-polling`,topic:`realtime`,tags:[`realtime`,`networking`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How does long polling work, and what does it cost compared with a WebSocket?`,back:`The client sends a request that the server **holds open** until there is
data or a timeout, then the client immediately asks again. It works through
any proxy, but every delivery costs a full HTTP request with headers, and
messages arriving between polls wait for the next request.`},{id:`message-ordering`,topic:`realtime`,tags:[`realtime`],difficulty:`hard`,related:[`chat`,`snowflake-ids`,`collaborative-docs`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How should a chat service order the messages in a conversation?`,back:`Have the **server assign a sequence number per conversation** (or a
time-ordered id) when it stores each message, not trust client clocks, which
drift. Clients sort by that number, and a gap tells them a message is missing
and should be fetched.`},{id:`presence-fanout`,topic:`realtime`,tags:[`realtime`],difficulty:`hard`,related:[`chat`,`collaborative-docs`],decks:[],version:1,retired:!1,distinctFrom:[],why:`In a group of 10,000, each status change goes to 10,000 people, and all
10,000 members keep changing. Apps instead fetch presence lazily for the
people on screen, or show it only in small groups.`,type:`choice`,question:`Why don't large chat apps push every online/offline change to every member of
big groups?`,options:[{text:`Each change goes to every member, so presence traffic grows with the square of the group's size`,correct:!0},{text:`Presence cannot be stored`,correct:!1},{text:`WebSockets cannot carry presence`,correct:!1},{text:`Members' clocks disagree`,correct:!1}]},{id:`presence-heartbeats`,topic:`realtime`,tags:[`realtime`],difficulty:`medium`,related:[`chat`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How does a chat service know a user has gone offline when their phone just
loses signal (no "goodbye" is ever sent)?`,back:`**Heartbeats with a timeout**: the client pings every N seconds, and the server
keeps a last-seen time (e.g. a key with a TTL). If no heartbeat arrives within
about 2–3 intervals, the user is shown as offline.`},{id:`push-is-best-effort`,topic:`realtime`,tags:[`realtime`,`queues`],difficulty:`medium`,related:[`push-gateway`,`notification-fanout`],decks:[],version:1,retired:!1,distinctFrom:[`push-when-offline`],type:`flip`,front:`Why should a chat app never rely on the push notification itself to carry the
message?`,back:`APNs and FCM are **best effort**: notifications can be delayed, collapsed or
dropped, and payloads are small (about 4 KB). Treat a push as a hint to "come
and sync". The app then fetches anything new from the server, which holds the
real copy.`},{id:`push-when-offline`,topic:`realtime`,tags:[`realtime`,`queues`],difficulty:`easy`,related:[`chat`,`notification-fanout`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Mobile operating systems close background connections to save battery, and
only their own push services (APNs for iOS, FCM for Android) can wake the
device.`,type:`choice`,question:`The recipient's phone app is closed. How does a new chat message reach them?`,options:[{text:`Keep the app's WebSocket open in the background forever`,correct:!1},{text:`Send a push notification through APNs or FCM; the app fetches messages when opened`,correct:!0},{text:`Retry the WebSocket every second until the app opens`,correct:!1},{text:`Send an SMS for every message`,correct:!1}]},{id:`reconnect-storm`,topic:`realtime`,tags:[`realtime`,`resilience`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`backoff-with-jitter`],why:`A million clients reconnecting in the same second is a self-inflicted DDoS.
Random jitter spreads them over many seconds. Deploys should also drain
servers gradually instead of dropping all connections at once.`,type:`choice`,question:`A gateway holding a million WebSocket connections restarts. How do you keep
the reconnects from overwhelming the other servers?`,options:[{text:`Clients reconnect immediately, as fast as possible`,correct:!1},{text:`Clients reconnect after a random delay that grows with each failed attempt`,correct:!0},{text:`The server sends every client a new address by email`,correct:!1},{text:`Clients stay disconnected until the user reopens the app`,correct:!1}]},{id:`routing-to-a-websocket`,topic:`realtime`,tags:[`realtime`,`queues`],difficulty:`hard`,related:[`chat`,`discord-messages`,`collaborative-docs`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`Each server records which users it holds (e.g. in Redis), or subscribes to a
channel per connected user. Broadcasting works for a handful of servers but
multiplies traffic by the server count.`,type:`choice`,question:`A chat has 50 WebSocket servers. A message for Bob arrives at server 1, but
Bob is connected to server 7. How does it reach him?`,options:[{text:`Server 1 opens its own connection to Bob's phone`,correct:!1},{text:`Look up Bob's server in a connection registry (or a pub/sub channel per user) and forward it there`,correct:!0},{text:`Broadcast it to all 50 servers and let each check`,correct:!1},{text:`Bob's client polls server 1`,correct:!1}]},{id:`sse-for-one-way`,topic:`realtime`,tags:[`realtime`,`networking`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`SSE is a long-lived HTTP response streaming events, and the browser's
EventSource reconnects and resumes on its own. WebSockets also work but add a
protocol upgrade and two-way framing that one-way updates do not need.`,type:`choice`,question:`A page shows live sports scores. Only the server sends updates. Which is the
simplest fit over plain HTTP, with reconnects built into the browser?`,options:[{text:`Server-Sent Events (SSE)`,correct:!0},{text:`WebSockets`,correct:!1},{text:`Long polling`,correct:!1},{text:`WebRTC data channels`,correct:!1}]},{id:`stateful-gateways`,topic:`realtime`,tags:[`realtime`,`availability`],difficulty:`medium`,related:[`chat`,`push-gateway`,`collaborative-docs`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why are WebSocket servers harder to run than stateless HTTP servers?`,back:`Each holds **long-lived connections**, so it is stateful: other servers must
find which one holds a user, a deploy or crash drops thousands of connections
at once, and load balancers cannot rebalance existing connections. Capacity is
counted in open connections (memory, file descriptors), not requests a second.`},{id:`sync-on-reconnect`,topic:`realtime`,tags:[`realtime`,`consistency`],difficulty:`medium`,related:[`chat`,`collaborative-docs`],decks:[],version:1,retired:!1,distinctFrom:[],why:`The live connection is only a fast path. The stored conversation, read from a
known position, is what guarantees completeness.`,type:`cloze`,text:`After reconnecting, a chat client asks for every message after the last
{{0}} it has seen, so nothing that
arrived while it was offline is lost.`,blanks:[[`sequence number`,`message id`,`cursor`,`offset`]]},{id:`typing-indicators`,topic:`realtime`,tags:[`realtime`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How should "is typing…" indicators be handled differently from messages?`,back:`They are **ephemeral**: send them over the live connection only, never store
or queue them, throttle them (one event every few seconds), and let them
expire on their own. A lost typing event costs nothing; a stored one only
wastes space and delivers stale state later.`},{id:`websocket-servers-needed`,topic:`realtime`,tags:[`realtime`,`estimation`],difficulty:`easy`,related:[`push-gateway`,`chat`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`At peak, 10 million clients hold WebSocket connections. One server
comfortably holds 50,000. How many servers do you need?`,answer:200,unit:`servers`,tolerance:1.5,solution:`10,000,000 ÷ 50,000 = **200 servers**. Add headroom so that when a server
dies, its 50,000 clients can reconnect to the others without overloading them.

Numbers: [Numbers to know](../docs/numbers/#connections).`},{id:`async-failover-loss`,topic:`replication`,tags:[`replication`,`availability`,`estimation`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A primary takes 5,000 writes/s and replicates asynchronously, with the
follower about 2 seconds behind. The primary's disk dies and the follower is
promoted. Roughly how many acknowledged writes are lost?`,answer:1e4,unit:`writes`,tolerance:1.5,solution:`Everything inside the replication lag is gone: 5,000 writes/s × 2 s =
**10,000 writes**. Synchronous (or semi-synchronous) replication would lose
none, at the cost of slower writes.

Numbers: [Numbers to know](../docs/numbers/#how-to-estimate).`},{id:`config-push-single-writer`,topic:`replication`,tags:[`replication`,`availability`,`consistency`],difficulty:`medium`,related:[`config-push`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`A config system sends every write through one root, which numbers the changes in order for its replicas. What does the single writer buy, and what must you add because of it?`,back:`It buys a simple total order: one counter, no global write coordination, and a replica can spot a missed change by a gap in the sequence numbers. Because every write needs the root, it must not be one machine: run a primary and a secondary, or a root failure stops every change.`},{id:`cross-region-async`,topic:`replication`,tags:[`replication`,`availability`,`networking`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`The price of async is a small window of writes that a regional failure can
lose (the RPO). Systems that need zero loss across regions pay the latency,
often with a nearby third region to keep it down.`,type:`choice`,question:`Why is replication between distant regions usually asynchronous?`,options:[{text:`Synchronous replication cannot cross regions`,correct:!1},{text:`Every commit would wait a cross-region round trip, often 50–150 ms`,correct:!0},{text:`Asynchronous replication never loses data`,correct:!1},{text:`Regions use different database versions`,correct:!1}]},{id:`disk-vs-app-replication`,topic:`replication`,tags:[`replication`,`availability`,`storage`],difficulty:`medium`,related:[`github-repo-replication`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Replicating a disk to a standby versus replicating at the application level:
what does the second give you?`,back:`A replicated disk (active/standby) keeps an exact copy, but only the active
machine serves traffic, and the standby waits idle until failover.
Application-level replication makes every copy a **live, readable replica**,
so all of them serve reads, and the application can use quorums to keep
writing with one copy down.`},{id:`failover-timeout`,topic:`replication`,tags:[`replication`,`availability`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How long should followers wait without hearing from the leader before failing
over? What does each choice risk?`,back:`**Too short**: a GC pause or a load spike looks like a crash, causing
needless failovers, which add load and can cause a split brain. **Too long**:
a real crash means a longer outage for writes. Typical values are seconds to
tens of seconds, tuned to the network's normal delays.`},{id:`last-write-wins-loss`,topic:`replication`,tags:[`replication`,`consistency`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`multi-leader-conflicts`],why:`LWW does converge, but by throwing writes away. It suits data where losing a
concurrent update is fine (a "last seen" time), not a shopping cart, where
both adds should survive.`,type:`choice`,question:`Replicas resolve conflicts with **last write wins** by timestamp. What can go
wrong?`,options:[{text:`One of two concurrent writes is silently lost, and clock skew can make the older one win`,correct:!0},{text:`Reads become slower than writes`,correct:!1},{text:`Replicas never converge`,correct:!1},{text:`Every conflict needs a human to resolve it`,correct:!1}]},{id:`leaderless-replication`,topic:`replication`,tags:[`replication`,`consistency`],difficulty:`medium`,related:[`shopping-cart`,`distributed-kv`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How do reads and writes work in leaderless (Dynamo-style) replication?`,back:`There is no leader: the client (or a coordinator node) sends each write to
all N replicas and succeeds when **W** confirm; a read asks replicas and
waits for **R** answers, taking the newest version. Replicas that missed
writes are fixed by read repair and background anti-entropy. Any replica can
take writes, so one node down does not stop them.`},{id:`monotonic-reads`,topic:`replication`,tags:[`replication`,`consistency`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`read-your-writes`],why:`A simple fix is to route each user's reads to the same replica (for example by
hashing the user id), so time never appears to move backwards for them.`,type:`cloze`,text:`A user sees a new comment, refreshes, and it is gone, because the second read
went to a replica further behind. The guarantee that prevents this is
{{0}}.`,blanks:[[`monotonic reads`,`monotonic read`,`monotonic-read`]]},{id:`multi-leader-conflicts`,topic:`replication`,tags:[`replication`,`consistency`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`With a leader in each region, what new problem appears, and how is it
handled?`,back:`The same record can be changed in two regions at once, giving a **write
conflict** found only later. Options: **last write wins** (simple, but drops
one write), merging (CRDTs or app logic), or avoiding conflicts by giving each
record a **home region** that takes all its writes.`},{id:`promoting-a-lagging-follower`,topic:`replication`,tags:[`replication`,`availability`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`After a failover with async replication, the old leader comes back with
writes the new leader never got. What happens to them, and why is that risky?`,back:`They are usually **discarded** when the old leader rejoins as a follower. That
is dangerous if anything outside the database already saw them: for example,
reused auto-increment ids can collide with keys a cache or another system
stored for the lost rows. Promote the most up-to-date follower, and reconcile
the discarded writes by hand.`},{id:`read-repair`,topic:`replication`,tags:[`replication`,`data-structures`],difficulty:`medium`,related:[`distributed-kv`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Read repair only fixes keys that get read; anti-entropy covers the rest. A
Merkle tree lets two replicas find which ranges differ by exchanging a few
hashes instead of all the data.`,type:`cloze`,text:`When a quorum read finds a replica with an older version and writes the newer
value back to it, that is {{0}}. A background process that compares
replicas using {{1}} to find and
fix differences is called anti-entropy.`,blanks:[[`read repair`],[`Merkle trees`,`Merkle tree`,`hash trees`,`hash tree`]]},{id:`read-replicas-pool-size`,topic:`replication`,tags:[`replication`,`estimation`,`availability`],difficulty:`medium`,related:[`read-replicas`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`Reads peak at 60,000/s and one MySQL replica serves 20,000 reads/s. Keeping
each replica at or under 75% even while one replica is down, how many
replicas do you need?`,answer:5,unit:`replicas`,tolerance:1.3,solution:`At 75%, a replica carries 0.75 × 20,000 = 15,000 reads/s, so the reads need
60,000 ÷ 15,000 = 4 replicas **still running**. Add one for the replica that
may fail: **5 replicas**. Four would sit at 75% on a good day, but losing one
leaves three at 100%.

Numbers: [Numbers to know](../docs/numbers/#servers-and-data-stores).`},{id:`read-replicas-stable-pick`,topic:`replication`,tags:[`replication`,`consistency`],difficulty:`hard`,related:[`read-replicas`],decks:[],version:1,retired:!1,distinctFrom:[`monotonic-reads`],why:`Taking the modulo over only the live replicas changes N, which moves almost
every id to a different, possibly further-behind replica, breaking monotonic
reads for ids that had nothing to do with the failure. Hashing over the
full configured list and re-picking only for the ids whose replica is down
moves those ids alone. Shopify fixed exactly this in its ProxySQL fork.`,type:`choice`,question:`Related reads share an id, and \`hash(id) % N\` over the replicas picks the
same replica for all of them. One replica goes down. How should the pick
change so that other ids keep their replica?`,options:[{text:`Index into the full list as before; only if that replica is down, pick again among the others`,correct:!0},{text:`Index into the list of replicas that are up, so N becomes N − 1`,correct:!1},{text:`Send every read to the primary until the replica is back`,correct:!1},{text:`Pick a random replica for every query while one is down`,correct:!1}]},{id:`read-your-writes`,topic:`replication`,tags:[`replication`,`consistency`],difficulty:`medium`,related:[],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`Common fixes: read the user's own data from the leader for a short while after
they write, or send the write's position with the read so a replica answers
only once it has caught up.`,type:`cloze`,text:`A user updates their profile, reloads, and sees the old version because the
read went to a lagging replica. That breaks {{0}}
consistency.`,blanks:[[`read-your-writes`,`read your writes`,`read-your-own-writes`,`read your own writes`]]},{id:`replicas-do-not-scale-writes`,topic:`replication`,tags:[`replication`,`sharding`],difficulty:`easy`,related:[`notion-sharding`,`ticket-booking`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`A database is overloaded by writes. Why does adding read replicas not help?`,back:`Every replica must apply **every write** the primary takes, so replicas add
read capacity but no write capacity; the primary still does all the writes
alone. To add write capacity you shard (split the data across several
primaries) or reduce the writes (batching, aggregation).`},{id:`semi-synchronous`,topic:`replication`,tags:[`replication`,`availability`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`sync-vs-async-replication`],why:`This is semi-synchronous replication. Waiting for one follower costs about one
round trip, and a single slow follower cannot stall writes, unlike waiting for
all three.`,type:`choice`,question:`A leader has three followers. Which setup keeps writes fairly fast but still
guarantees that every acknowledged write is on at least two machines?`,options:[{text:`Asynchronous replication to all three`,correct:!1},{text:`Synchronous replication to all three`,correct:!1},{text:`Wait for any one follower to confirm, and replicate to the others asynchronously`,correct:!0},{text:`No followers, and a nightly backup`,correct:!1}]},{id:`split-brain`,topic:`replication`,tags:[`replication`,`consistency`,`availability`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Only one side of a partition can hold a majority, so only one leader can be
elected per term. A fencing token (the term or epoch number) lets storage and
followers reject an old leader that does not yet know it was replaced.`,type:`choice`,question:`The old leader is cut off by a network partition, a follower is promoted, and
now both accept writes. What prevents this **split brain**?`,options:[{text:`A shorter heartbeat timeout`,correct:!1},{text:`Adding more followers`,correct:!1},{text:`Electing leaders by majority vote and rejecting writes that carry an older term (a fencing token)`,correct:!0},{text:`Restarting the old leader automatically when it reconnects`,correct:!1}]},{id:`sync-vs-async-replication`,topic:`replication`,tags:[`replication`,`consistency`,`availability`],difficulty:`medium`,related:[],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Synchronous vs asynchronous replication: what does each give up?`,back:`**Synchronous**: the leader waits for the follower before acknowledging, so a
failover loses nothing, but every write is slower and a slow follower stalls
writes. **Asynchronous**: writes are fast, but a failover can lose the last
writes the follower had not received.`},{id:`backoff-with-jitter`,topic:`resilience`,tags:[`resilience`,`queues`],difficulty:`medium`,related:[`web-crawler`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why add **jitter** to exponential backoff when clients retry?`,back:`Without jitter, every client that failed at the same moment retries at the
same moments (1 s, 2 s, 4 s…), hitting the recovering service in synchronized
waves. Random jitter spreads the retries out so the service can recover.`},{id:`bulkheads`,topic:`resilience`,tags:[`resilience`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What is a **bulkhead**, and what failure does it prevent?`,back:`Separate, limited pools of threads or connections for each dependency (or
kind of work), like the watertight compartments of a ship. When one
dependency gets slow, only its pool fills up; calls to everything else still
have resources, so one bad dependency cannot take the whole service down.`},{id:`circuit-breaker`,topic:`resilience`,tags:[`resilience`,`availability`],difficulty:`medium`,related:[`push-gateway`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`Failing fast frees the caller's threads and connections and stops piling load
on a struggling dependency. After a cool-down it goes "half-open" and lets
trial calls through.`,type:`choice`,question:`What does a **circuit breaker** do when calls to a dependency keep failing?`,options:[{text:`Retries each failed call until it succeeds`,correct:!1},{text:`Fails calls fast for a while instead of sending them, then lets a few through to test recovery`,correct:!0},{text:`Moves the dependency to another region`,correct:!1},{text:`Queues calls until the dependency is back`,correct:!1}]},{id:`deadline-propagation`,topic:`resilience`,tags:[`resilience`,`networking`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`gRPC supports this directly. Without it, a request that timed out at the edge can
keep doing expensive work in every service below.`,type:`cloze`,text:`Passing the time a request has left along with each downstream call, so
services stop work the original caller has already given up on, is called
{{0}}.`,blanks:[[`deadline propagation`,`deadline passing`,`deadlines`]]},{id:`fail-open-or-closed`,topic:`resilience`,tags:[`resilience`],difficulty:`hard`,related:[`rate-limiter`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`The rate limiter's shared counter store goes down. Should the limiter fail
open (allow) or closed (reject)?`,back:`Usually **open** for general API traffic: an outage of a protective layer
should not become a full outage, and a local per-server limit can cap the
risk meanwhile. **Closed** where abuse is the bigger danger, such as login
attempts or costly operations. Decide in advance and alert either way.`},{id:`fixed-window-boundary`,topic:`resilience`,tags:[`resilience`],difficulty:`medium`,related:[`rate-limiter`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What is the flaw of a fixed-window rate limiter (100 requests per calendar
minute), and what fixes it?`,back:`A client can send 100 requests at 12:00:59 and 100 more at 12:01:00:
**200 in two seconds**, twice the intended rate. A **sliding window** (a log of
timestamps, or the cheaper sliding window counter that weights the previous
window) or a token bucket avoids the boundary burst.`},{id:`graceful-degradation`,topic:`resilience`,tags:[`resilience`,`availability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What is graceful degradation? Give an example.`,back:`Keeping the core of the product working when a part fails or load is too
high, by switching off or simplifying the rest. For example, if the
recommendation service is down, a shop shows **best-sellers** instead of an
error, and checkout keeps working.`},{id:`hedged-requests`,topic:`resilience`,tags:[`resilience`,`replication`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What is a **hedged request**, and what does it trade?`,back:`If a read has not returned by about the p95 latency, send the same request to
**a second replica** and use whichever answers first. It cuts tail latency
sharply for roughly 5% more load. Only safe for idempotent reads, and the
extra load must be capped so it does not make an overload worse.`},{id:`leaky-bucket`,topic:`resilience`,tags:[`resilience`],difficulty:`medium`,related:[`rate-limiter`],decks:[],version:1,retired:!1,distinctFrom:[`token-bucket`],why:`It produces a perfectly smooth output, which protects a downstream system
that cannot take bursts, at the cost of added delay for queued requests.`,type:`cloze`,text:`A {{0}} rate limiter puts requests in a queue of fixed size and
lets them out at a constant rate; when the queue is full, new requests are
rejected.`,blanks:[[`leaky bucket`]]},{id:`load-shedding`,topic:`resilience`,tags:[`resilience`,`availability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Accepting everything makes every request slow, so many time out and all the
work is wasted. Shedding keeps the served requests fast; shed the least
important traffic first and tell clients when to retry.`,type:`choice`,question:`A service gets 150% of the load it can handle. What keeps it most useful?`,options:[{text:`Accept every request and let them all slow down`,correct:!1},{text:`Queue every request until there is capacity`,correct:!1},{text:`Reject the excess early and cheaply (429 or 503), serving the rest at normal speed`,correct:!0},{text:`Restart the servers to clear their memory`,correct:!1}]},{id:`load-shedding-at-the-gateway`,topic:`resilience`,tags:[`resilience`,`availability`],difficulty:`medium`,related:[`load-shedding`],decks:[],version:1,retired:!1,distinctFrom:[],why:`A backend that rejects a request has already accepted the connection, read
and parsed it: during an overload that work is the problem. The gateway sees
every request first, can rank it by priority and drop the lowest before the
backend spends anything. The gateway then needs capacity for the whole spike,
shed requests included.`,type:`choice`,question:`A backend gets 125% of what it can serve, mostly low-priority log uploads.
Where should those requests be rejected?`,options:[{text:`In the backend, which knows best what each request costs`,correct:!1},{text:`At the gateway in front of it, before they are forwarded`,correct:!0},{text:`In the database, when its connection pool is full`,correct:!1},{text:`Nowhere: queue them in the backend until the spike passes`,correct:!1}]},{id:`retry-amplification`,topic:`resilience`,tags:[`resilience`,`availability`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Attempts multiply at each layer: 3 × 3 × 3 = 27. Retrying at every layer turns
an overloaded service into a crushed one. Retry at one layer only, and cap
retries with a budget (e.g. at most 10% extra traffic).`,type:`choice`,question:`A request goes through services A → B → C → D. A, B and C each make up to 3
attempts when their call fails. If D is down, how many calls can one user
request send to D?`,options:[{text:`3`,correct:!1},{text:`9`,correct:!1},{text:`27`,correct:!0},{text:`81`,correct:!1}]},{id:`shared-rate-limit-counter`,topic:`resilience`,tags:[`resilience`,`consistency`],difficulty:`medium`,related:[`rate-limiter`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Each replica sees only its share of a client's traffic. Keep the counter in a
shared store and use an atomic increment (such as Redis \`INCR\`) before the
decision, so two replicas cannot both admit the last request.`,type:`choice`,question:`A rate limiter runs as 10 replicas, and each keeps its own counter with a
limit of 100 requests a minute per client. What happens?`,options:[{text:`The limit works exactly as intended`,correct:!1},{text:`A client spread across replicas can get up to 1,000 requests a minute`,correct:!0},{text:`Each client is limited to 10 a minute`,correct:!1},{text:`Requests are rejected at random`,correct:!1}]},{id:`sliding-window-counter`,topic:`resilience`,tags:[`resilience`],difficulty:`hard`,related:[`rate-limiter`],decks:[],version:1,retired:!1,distinctFrom:[`fixed-window-boundary`],type:`estimate`,question:`A sliding window counter limits a client to 100 requests a minute. The
previous minute had 80 requests; 20 seconds into the current minute there have
been 30. What count does the limiter estimate for the last 60 seconds?`,answer:83,unit:`requests`,tolerance:1.2,solution:`The sliding minute covers the last 40 s of the previous window, 40/60 ≈ 0.67
of it. Estimate = 30 + 80 × 0.67 ≈ 30 + 53 = **83 requests**, so the next
request is allowed (83 < 100). It assumes the previous minute's requests were
spread evenly.

Numbers: [Numbers to know](../docs/numbers/#how-to-estimate).`},{id:`stale-queued-requests`,topic:`resilience`,tags:[`resilience`,`queues`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`The server does useless work while new requests wait behind it, so it never
recovers. Bound the queue, drop requests that have already waited longer than
the client's timeout, or serve the newest first under overload.`,type:`choice`,question:`Under load, requests wait 30 s in a server's queue, but clients give up after
5 s. What is the main problem?`,options:[{text:`The server spends its capacity on requests whose clients have already gone`,correct:!0},{text:`The queue uses too much memory`,correct:!1},{text:`Clients get duplicate responses`,correct:!1},{text:`Requests are processed out of order`,correct:!1}]},{id:`timeouts-on-every-call`,topic:`resilience`,tags:[`resilience`,`networking`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why must every remote call have a timeout, and how do you pick its value?`,back:`Without one, a hung dependency holds the caller's threads and connections
forever, until the caller fails too, and the failure cascades upstream. Set
it from the dependency's normal **p99 latency plus a margin**, and within the
time the caller itself has left.`},{id:`token-bucket`,topic:`resilience`,tags:[`resilience`],difficulty:`medium`,related:[`rate-limiter`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Tokens refill at rate R up to a capacity of N; each request spends one. A
client that was idle has a full bucket and may burst, which suits real
traffic. A leaky bucket instead smooths output to a constant rate.`,type:`choice`,question:`Which rate-limiting algorithm lets a client burst up to N requests at once,
then continue at a steady average rate?`,options:[{text:`Token bucket`,correct:!0},{text:`Leaky bucket that queues requests and drains them at a fixed rate`,correct:!1},{text:`Fixed window counter`,correct:!1},{text:`Sliding log`,correct:!1}]},{id:`api-gateway-session-cache`,topic:`security`,tags:[`security`,`caching`],difficulty:`medium`,related:[`api-gateway`],decks:[],version:1,retired:!1,distinctFrom:[],why:`The TTL is the longest a revoked token can still be used. A few minutes is the
usual compromise between auth load and how fast a revocation takes effect.`,type:`flip`,front:`An API gateway caches each validated session token for 5 minutes instead of
asking the auth service on every call. What does that buy, and what does it
cost?`,back:`**Buys**: the auth service sees only the misses (at a 95% hit rate, 1 call in
20), and most calls skip a network hop. **Costs**: a token revoked at the auth
service keeps working until its entry expires. Keep the TTL short, and delete
the entry, or add a ban entry the gateway checks on every call, on logout or
when an account is blocked.`},{id:`authn-vs-authz`,topic:`security`,tags:[`security`,`api-design`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:'They fail differently: a missing or bad credential is `401 Unauthorized`\n(despite the name, an authentication failure), a valid user without the\nright is `403 Forbidden`. Authorization must be checked on every object, not\nonly at login: "is this invoice yours?" is the check most often forgotten.',type:`cloze`,text:`Checking **who** is calling is {{0}}; checking **what**
that caller is allowed to do is {{1}}.`,blanks:[[`authentication`,`authn`],[`authorization`,`authz`]]},{id:`botnet-per-ip-limit`,topic:`security`,tags:[`security`,`estimation`,`resilience`],difficulty:`hard`,related:[`rate-limiter`],decks:[],version:1,retired:!1,distinctFrom:[`login-brute-force-time`],type:`estimate`,question:`A login endpoint limits each IP address to 10 attempts a minute. A botnet
with 10,000 IP addresses runs a credential-stuffing attack. How many attempts
an hour can it make?`,answer:6e6,unit:`login attempts per hour`,tolerance:1.5,solution:`10,000 IPs × 10 a minute = 100,000 a minute; × 60 = **6,000,000 attempts an
hour**. Per-IP limits alone barely slow a botnet. Add limits per account,
watch for global spikes in failed logins, check passwords against breached
lists and require a second factor.

Numbers: [Numbers to know](../docs/numbers/#per-day-to-per-second).`},{id:`csrf-and-cookies`,topic:`security`,tags:[`security`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`session-cookie-flags`],why:`A malicious page can submit a form to your site, and the browser adds your
cookie. A header must be set by your own page's script, which other origins
cannot do. Defend cookie sessions with \`SameSite\`, a CSRF token on
state-changing requests, and never changing state on GET.`,type:`choice`,question:"Why is an app that authenticates with a session cookie exposed to CSRF, while\none that sends a bearer token in the `Authorization` header is not?",options:[{text:`The browser attaches cookies automatically, even to requests another site triggers`,correct:!0},{text:`Cookies are sent unencrypted`,correct:!1},{text:`Bearer tokens expire sooner than cookies`,correct:!1},{text:`CSRF only works against GET requests`,correct:!1}]},{id:`encryption-at-rest-threat`,topic:`security`,tags:[`security`,`storage`,`databases`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`The storage layer decrypts transparently for anyone the database lets in, so
stolen credentials and injection see plaintext. Traffic needs encryption in
transit (TLS). For data that must stay unreadable even to someone holding
the database login, encrypt fields in the application with keys from a KMS.`,type:`choice`,question:`The cloud database encrypts its disks at rest with a managed key. Which
attack does that stop?`,options:[{text:`Reading a stolen disk, a discarded drive or a copied raw volume outside the service`,correct:!0},{text:`An attacker logging in with the app's leaked database password`,correct:!1},{text:`SQL injection through the app`,correct:!1},{text:`Someone sniffing traffic between the app and the database`,correct:!1}]},{id:`envelope-encryption`,topic:`security`,tags:[`security`,`storage`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`KMS encrypt calls take only small payloads (4 KB in AWS KMS) and are
rate-limited. Rotating the master key means re-wrapping small data keys, not
re-encrypting the data, and deleting a key makes everything under it
unreadable (crypto-shredding).`,type:`flip`,front:`What is **envelope encryption** with a KMS, and why not send all the data to
the KMS to encrypt?`,back:`Encrypt the data locally with a **data key**, then have the KMS encrypt
(wrap) that data key with a **master key** that never leaves the KMS; store
the wrapped data key next to the data. Only a few hundred bytes go to the
KMS per data key, so gigabytes are encrypted at local speed, and every
unwrap is authorized and logged.`},{id:`idempotency-is-not-replay-protection`,topic:`security`,tags:[`security`,`api-design`],difficulty:`hard`,related:[`payments`],decks:[],version:1,retired:!1,distinctFrom:[`idempotency-key-design`,`webhook-receiver`],why:`TLS already stops replays on the wire; this matters for requests that are
captured or passed along, like webhooks and signed API calls. The two
mechanisms solve different problems and are often used together.`,type:`flip`,front:`An API already requires idempotency keys. Does that protect it against an
attacker replaying a captured request?`,back:`No. Idempotency keys stop the **client's own retries** from doing the work
twice, and only while the key is stored (often 24 hours); a replay after
that, or with a new key, runs again. Replay protection needs the request to
be **signed with a timestamp** (and a nonce), rejected when older than a few
minutes, with nonces remembered for that window.`},{id:`jwt-algorithm-check`,topic:`security`,tags:[`security`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:"Libraries that trusted the header have accepted unsigned tokens (`none`) and\ntokens signed with HMAC using the public RSA key as the secret. Pin the\nalgorithm and key, then check `exp`, the issuer (`iss`) and the audience\n(`aud`), so a token minted for another service is refused.",type:`choice`,question:'A service receives a JWT whose header says `"alg": "none"`. What should it\ndo?',options:[{text:"Accept it if the payload's `exp` is still in the future",correct:!1},{text:`Reject it: accept only the algorithm and key the service expects, never the one the token names`,correct:!0},{text:`Accept it only from internal callers`,correct:!1},{text:`Verify it with the HMAC secret instead`,correct:!1}]},{id:`jwt-payload-is-readable`,topic:`security`,tags:[`security`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`jwt-algorithm-check`],why:`Do not put secrets or sensitive personal data in a JWT; it ends up in
browser storage, logs and proxies. If the claims must be hidden, encrypt them
(JWE) or use an opaque token that points to server-side data.`,type:`cloze`,text:`Anyone holding a signed JWT can read its claims: the payload is only
{{0}}-encoded, not encrypted. The signature proves the claims
were not {{1}}.`,blanks:[[`base64url`,`base64`],[`changed`,`modified`,`tampered with`,`altered`]]},{id:`jwt-revocation`,topic:`security`,tags:[`security`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Each fix brings back some of the lookup that stateless tokens avoided. The
usual compromise is short access tokens plus revocable refresh tokens: a
revoked user keeps access for at most a few minutes.`,type:`flip`,front:`A user logs out or is banned, but their JWT access token is still valid for
an hour. Why can't you just revoke it, and what are the options?`,back:`Services accept a JWT by checking its signature and \`exp\` alone, without
asking any store, so nothing can take it back before it expires. Options:
keep access tokens **short-lived** (5–15 minutes) and revoke the
**refresh token**, which is checked against a store; keep a **denylist** of
revoked token ids (\`jti\`) checked on each request until they expire; or use
opaque tokens that services look up (introspection).`},{id:`leaked-signed-url`,topic:`security`,tags:[`security`,`storage`],difficulty:`medium`,related:[`file-storage`,`video-streaming`],decks:[],version:1,retired:!1,distinctFrom:[`presigned-upload`],why:`A signed URL is a bearer credential: anyone with it can use it until it
expires, and the storage service never sees your sessions. Revoking one early
usually means revoking the credentials that signed it, which breaks every
URL they signed. So keep links short-lived and re-issue them on demand.`,type:`choice`,question:`Private files are shared through signed download URLs. A link gets posted
publicly. What limits the damage best?`,options:[{text:`Short expiry times, minutes rather than days, issued per request after an access check`,correct:!0},{text:`Making the object key hard to guess`,correct:!1},{text:`Deleting the link from where it was posted`,correct:!1},{text:`Checking the user's session cookie at the storage service`,correct:!1}]},{id:`least-privilege-role`,topic:`security`,tags:[`security`,`storage`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`If the worker is compromised, say through a malicious image that exploits
the image library, the attacker gets only what its role allows. One role per
workload, scoped to the actions and resources it uses, keeps the blast radius
small.`,type:`choice`,question:`A thumbnail worker reads uploaded images and writes thumbnails to the same
bucket. Which permissions follow least privilege?`,options:[{text:`Full access to the bucket, to keep the policy simple`,correct:!1},{text:`The same role as the API servers`,correct:!1},{text:"Read on the `uploads/` prefix and write on the `thumbnails/` prefix only",correct:!0},{text:`Read and write on every bucket in the account`,correct:!1}]},{id:`login-brute-force-time`,topic:`security`,tags:[`security`,`estimation`,`resilience`],difficulty:`medium`,related:[`rate-limiter`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`Logins are limited to 5 attempts a minute per account. How long would one
attacker need to try 1 million passwords against a single account?`,answer:140,unit:`days`,tolerance:1.5,solution:`1,000,000 ÷ 5 = 200,000 minutes. ÷ 60 ≈ 3,300 hours; ÷ 24 ≈ **140 days**.
Without the limit, at 100 attempts a second it would take under 3 hours. The
per-account limit makes guessing one account hopeless, but not trying one
common password against many accounts.

Numbers: [Numbers to know](../docs/numbers/#time-and-conversions).`},{id:`mtls-between-services`,topic:`security`,tags:[`security`,`networking`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`tls-termination`],why:`A service mesh (Istio, Linkerd) or SPIFFE usually automates this with
short-lived certificates renewed every few hours, so a stolen certificate is
soon useless and nobody rotates certificates by hand.`,type:`flip`,front:`What does **mutual TLS** between internal services add over ordinary TLS,
and what does it cost?`,back:`With ordinary TLS only the client checks the server's certificate. With mTLS
the **caller presents a certificate too**, so every connection proves which
service is calling. Access rules can then say "only \`orders\` may call
\`payments\`" instead of trusting anything inside the network. The cost is
issuing and rotating a certificate for every workload.`},{id:`oauth-pkce`,topic:`security`,tags:[`security`,`api-design`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`PKCE replaced the implicit flow, which returned tokens in the redirect URL
where they could leak through history and referrers. Current guidance
(OAuth 2.1) recommends PKCE for every client, even ones with a secret.`,type:`flip`,front:`Why does a mobile app or single-page app use the OAuth authorization code
flow **with PKCE**?`,back:`The app cannot keep a client secret: anyone can unpack it. So it makes a
random **code verifier**, sends only its hash (the code challenge) with the
authorization request, and must present the verifier to exchange the code
for tokens. An attacker who intercepts the authorization code (a hijacked
redirect, a log) cannot redeem it without the verifier.`},{id:`secret-rotation`,topic:`security`,tags:[`security`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Rotate on a schedule and immediately after a leak. Better still are dynamic
credentials: the secrets manager creates a database user per instance that
expires in hours, so there is little to rotate and a leak is short-lived.`,type:`flip`,front:`How should a service get its database password, and how do you rotate it
without downtime?`,back:`Not from code, the image or the repository: fetch it at runtime from a
**secrets manager** (Vault, AWS Secrets Manager), authenticated by the
workload's own identity, with every read logged. To rotate, let **two
credentials be valid at once**: create the new one, roll it out, then revoke
the old one when nothing uses it.`},{id:`session-cookie-flags`,topic:`security`,tags:[`security`,`api-design`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`HttpOnly does not make XSS harmless: injected script can still make requests
as the user while the page is open, but it cannot carry the token away.
Cookies bring CSRF instead, which SameSite and CSRF tokens address.`,type:`flip`,front:`Where should a browser app keep its session token, and with which cookie
flags?`,back:`In a cookie marked **HttpOnly** (page scripts cannot read it, so an XSS bug
cannot steal it), **Secure** (sent only over HTTPS) and **SameSite=Lax** or
**Strict** (not sent with most requests started by other sites). A token in
\`localStorage\` is readable by every script on the page, so one XSS bug sends
it to the attacker.`},{id:`ssrf`,topic:`security`,tags:[`security`,`networking`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`The server sits inside the network: \`http://169.254.169.254/\` can hand out
cloud credentials, and internal admin APIs trust it. Allow only http(s),
resolve the host and block private and link-local ranges (again after every
redirect, against DNS rebinding), fetch through an isolated egress proxy and
require token-based metadata access (IMDSv2).`,type:`choice`,question:`A "link preview" feature makes the server fetch any URL a user pastes. What
is the main risk?`,options:[{text:`Cross-site scripting in the user's browser`,correct:!1},{text:`Server-side request forgery: the server fetches internal addresses such as the cloud metadata service`,correct:!0},{text:`CSRF against the user's session`,correct:!1},{text:`Clickjacking`,correct:!1}]},{id:`consistent-hashing`,topic:`sharding`,tags:[`sharding`,`caching`],difficulty:`medium`,related:[`cdn-tiered-cache`,`distributed-kv`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`flip`,front:"Why use consistent hashing instead of `hash(key) % N` to pick a shard?",back:`With \`% N\`, adding or removing one server changes N and remaps almost every
key. With consistent hashing, only about **1/N of the keys move**, those
between the new server and its neighbour on the ring. Virtual nodes spread the
load evenly.`},{id:`cross-shard-joins`,topic:`sharding`,tags:[`sharding`,`databases`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Two tables you often join end up on different shards. What are your options?`,back:`**Co-locate** them by sharding both on the same key (orders and their items
by \`order_id\`); **denormalize** the needed fields into one table; or **join in
the application** with a second lookup. Distributed joins and transactions
across shards exist, but they are slow and fragile.`},{id:`geo-partitioning`,topic:`sharding`,tags:[`sharding`,`availability`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`The trade-off: requests that span users in different regions (a chat between
continents) become cross-region calls.`,type:`cloze`,text:`Placing each user's data in a region near them, which also helps meet
data-residency laws, is called
{{0}}.`,blanks:[[`geo-partitioning`,`geo-sharding`,`geographic partitioning`,`geographic sharding`]]},{id:`global-secondary-index`,topic:`sharding`,tags:[`sharding`,`databases`,`consistency`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`The alternative, a **local** index on each shard, keeps writes on one shard
but makes every lookup by email a scatter-gather over all shards.`,type:`choice`,question:"Users are sharded by `user_id`, and you add a **global** secondary index on\n`email`, itself partitioned by email. What do you pay for fast email lookups?",options:[{text:`Every email lookup must ask all shards`,correct:!1},{text:`A write can touch two shards, so the index is often updated asynchronously and may lag`,correct:!0},{text:`Emails must be unique across shards`,correct:!1},{text:"Users can no longer be found by `user_id`",correct:!1}]},{id:`good-partition-key`,topic:`sharding`,tags:[`sharding`],difficulty:`medium`,related:[`notion-sharding`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What makes a good partition key?`,back:`**Many distinct values** with fairly even load, so no shard gets hot, and a
match with the access pattern, so most requests touch **one shard**. A key
that spreads data perfectly but forces every query to ask all shards is a
bad key.`},{id:`hot-partition-key`,topic:`sharding`,tags:[`sharding`,`streaming`],difficulty:`hard`,related:[`view-counting`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],why:`More shards do not help: one key always hashes to one shard. Salting the key
spreads its writes over N shards, and reads add up N small counters (or a
cache holds the total).`,type:`choice`,question:"You shard view counts by `video_id`. One viral video now gets 200,000 writes\na second, far more than one shard can take. What is the usual fix?",options:[{text:"Shard by `user_id` instead",correct:!1},{text:`Add more shards; the hash spreads the load`,correct:!1},{text:"Split the hot key: write to `video_id#0` … `video_id#N` and sum them on read",correct:!0},{text:`Put the counter in a bigger database`,correct:!1}]},{id:`logical-shards`,topic:`sharding`,tags:[`sharding`],difficulty:`hard`,related:[`notion-sharding`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why create many more logical shards than machines, such as 480 logical shards
on 32 databases?`,back:`Keys map to logical shards once and never change. Growing the fleet means
**moving whole logical shards** to new machines and updating a small routing
table, with no rehashing of keys. With one shard per machine, adding a
machine would mean splitting data by hand.`},{id:`nearby-search-balance-by-load`,topic:`sharding`,tags:[`sharding`,`data-structures`],difficulty:`medium`,related:[`nearby-search`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Users are packed into cities, so equal areas put a whole city in one hot
geoshard. Balancing by load splits a metro into small geoshards and lets a
sparse region share one. Cells stay contiguous, so a search still reads only
a few geoshards; random grouping would scatter every search over all of them.`,type:`choice`,question:`You shard a nearby-people index by location, grouping map cells into
geoshards. How should the cells be grouped so no geoshard runs hot?`,options:[{text:`Equal areas: every geoshard covers the same number of cells`,correct:!1},{text:`One geoshard per country`,correct:!1},{text:`Equal load: score each cell by its users and searches, and group neighbouring cells until a geoshard reaches its share`,correct:!0},{text:`Random cells per geoshard, so load evens out`,correct:!1}]},{id:`nearby-search-move-between-geoshards`,topic:`sharding`,tags:[`sharding`,`streaming`,`consistency`],difficulty:`hard`,related:[`nearby-search`],decks:[],version:1,retired:!1,distinctFrom:[],why:`The two writes are on different indexes and are not atomic. Out of order, an
older move can put the user back where they were, or in two geoshards at
once. A periodic resync from the source of truth repairs what slips through.`,type:`flip`,front:`A user flies to another city, so their new location belongs to another
geoshard. What does the indexer do, and how do you stop two quick moves from
being applied in the wrong order?`,back:`Delete the user from the old geoshard and insert them into the new one. Key
the change events by user id, so all of one user's changes land in one
stream partition and are applied in order by one consumer.`},{id:`nearby-search-shards-per-search`,topic:`sharding`,tags:[`sharding`,`estimation`],difficulty:`hard`,related:[`nearby-search`],decks:[],version:1,retired:!1,distinctFrom:[],why:`With scatter-gather, more shards add work per search, not capacity; only
more copies of each shard help. Sharding by the field the query filters on
(here, location) is what makes shards add capacity.`,type:`estimate`,question:`A dating app's user index is split into 7 shards by hash of user id and
takes 6,000 nearby searches a second. How many searches a second does each
shard serve?`,answer:6e3,unit:`searches/s`,tolerance:1.5,solution:`Neighbours are scattered over every shard, so each search asks all 7 and
merges: 6,000 × 7 = 42,000 shard searches, ÷ 7 shards = **6,000 a second
per shard**, whatever the shard count. Sharded by location, a search reads
about 3 of the 7: 6,000 × 3 ÷ 7 ≈ 2,600 per shard.

Numbers: [Numbers to know](../docs/numbers/#throughput-and-capacity).`},{id:`nodes-for-storage`,topic:`sharding`,tags:[`sharding`,`estimation`,`storage`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`You store 60 TB of data with 3 replicas of everything, and each node can hold
4 TB. How many nodes do you need, ignoring headroom?`,answer:45,unit:`nodes`,tolerance:1.5,solution:`60 TB × 3 replicas = 180 TB in total. 180 ÷ 4 = **45 nodes**. In practice
you keep disks well below full, which makes it 60 or more.

Numbers: [Numbers to know](../docs/numbers/#how-to-estimate).`},{id:`online-resharding`,topic:`sharding`,tags:[`sharding`,`replication`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How do you move a shard's data to a new machine without stopping writes?`,back:`**Copy a snapshot** to the new machine, then **replay the change log** (the
replication stream or CDC) until it is nearly caught up. Briefly pause writes
to that shard (or fence them), apply the last changes, **switch the routing
entry**, and resume. Verify, then delete the old copy.`},{id:`range-vs-hash-partitioning`,topic:`sharding`,tags:[`sharding`,`databases`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Hashing scatters neighbouring keys across all shards, so a range scan must ask
every shard. Range partitioning keeps them together, but risks hot spots when
writes cluster at one end of the range.`,type:`choice`,question:`Which query gets much more expensive if you partition by a **hash** of the
key instead of by **key range**?`,options:[{text:`Fetch the row for one key`,correct:!1},{text:`Scan all keys between two values, such as events between 10:00 and 11:00`,correct:!0},{text:`Insert a new row`,correct:!1},{text:`Count the rows on one shard`,correct:!1}]},{id:`scatter-gather`,topic:`sharding`,tags:[`sharding`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`With 100 shards, even a 1% chance of a slow shard per request makes most
scatter-gather queries slow. Choose keys so the frequent queries hit one
shard.`,type:`cloze`,text:`A query that cannot be routed by the partition key is sent to every shard and
the results merged. This is a {{0}} query,
and its latency is set by the {{1}} shard.`,blanks:[[`scatter-gather`,`scatter gather`,`fan-out`],[`slowest`]]},{id:`search-indexing-shards-vs-replicas`,topic:`sharding`,tags:[`sharding`,`replication`],difficulty:`medium`,related:[`search-indexing`],decks:[],version:1,retired:!1,distinctFrom:[],why:`A query has to visit one copy of every shard, so more shards add work per
query rather than capacity. Replicas are full copies that can each answer
for their shard: they add query throughput and survive the loss of a node.
They cost writes, since every copy indexes every document. Shards are for
size and indexing spread; replicas are for reads and availability.`,type:`choice`,question:`A search index is split into 3 shards with no replicas, and queries are
growing past what the cluster can serve. Its size is fine. What should you
add?`,options:[{text:`More shards, so each query searches less data`,correct:!1},{text:`Replicas of each shard, so queries spread over more copies`,correct:!0},{text:`A bigger refresh interval, so writes are cheaper`,correct:!1},{text:`A second index with the same data and no shards`,correct:!1}]},{id:`shards-for-write-rate`,topic:`sharding`,tags:[`sharding`,`estimation`],difficulty:`easy`,related:[`notion-sharding`,`ticket-booking`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`Peak load is 120,000 writes/s. One primary can safely take 8,000 writes/s.
How many shards do you need?`,answer:15,unit:`shards`,tolerance:1.5,solution:`120,000 ÷ 8,000 = **15 shards**. Round up and add headroom for growth and
uneven keys; with logical shards, later growth is a matter of moving shards.

Numbers: [Numbers to know](../docs/numbers/#servers-and-data-stores).`},{id:`snowflake-clock-backwards`,topic:`sharding`,tags:[`sharding`,`consistency`],difficulty:`hard`,related:[`snowflake-ids`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Reusing timestamps it has already issued ids for would create duplicates with
the same worker id and sequence. Waiting out a small jump is safe; a large one
should take the generator out of service.`,type:`choice`,question:`A Snowflake id generator sees its clock jump **backwards** by 50 ms. What
should it do?`,options:[{text:`Refuse to issue ids, or wait, until the clock passes the last timestamp it used`,correct:!0},{text:`Reset the sequence to 0 and carry on`,correct:!1},{text:`Pick a new random worker id`,correct:!1},{text:`Ignore it; the sequence keeps ids unique`,correct:!1}]},{id:`snowflake-id-layout`,topic:`sharding`,tags:[`sharding`,`data-structures`],difficulty:`medium`,related:[`snowflake-ids`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How does a Snowflake id fit time, worker and sequence into 64 bits?`,back:`1 unused sign bit, **41 bits of milliseconds** since a custom epoch (about 69
years), **10 bits of worker id** (1,024 generators) and a **12-bit sequence**
(4,096 ids per millisecond per worker). Ids sort roughly by time, and no
generator needs to ask another for anything.`},{id:`snowflake-throughput`,topic:`sharding`,tags:[`sharding`,`estimation`],difficulty:`easy`,related:[`snowflake-ids`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A Snowflake generator has a 12-bit sequence per millisecond. At most how many
ids can one worker issue per second?`,answer:4096e3,unit:`ids/s per worker`,tolerance:1.2,solution:`2¹² = 4,096 ids per millisecond. × 1,000 ms = **4,096,000 ids/s**, about 4
million. When the sequence runs out, the generator waits for the next
millisecond.

Numbers: [Numbers to know](../docs/numbers/#powers-of-two-and-ten).`},{id:`timestamp-key-hotspot`,topic:`sharding`,tags:[`sharding`,`streaming`],difficulty:`medium`,related:[`metrics-ingest`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Sensor readings are range-partitioned by timestamp. Why does one shard take
all the writes, and what is the fix?`,back:`All new readings have "now" as their key, so they land in the newest range,
on one shard. Put something else first: partition by **(sensor_id,
timestamp)** or prefix the key with a small hash bucket, so writes spread
while each sensor's readings stay ordered by time.`},{id:`virtual-nodes`,topic:`sharding`,tags:[`sharding`,`data-structures`],difficulty:`hard`,related:[`distributed-kv`],decks:[],version:1,retired:!1,distinctFrom:[`consistent-hashing`],why:`With one point each, servers get very uneven arcs of the ring, and a failed
server dumps its whole arc on its single neighbour. Many points per server
average out the arcs; giving bigger machines more points also weights them.`,type:`choice`,question:`Why does consistent hashing give each server many **virtual nodes** on the
ring instead of one position?`,options:[{text:`So each key is stored on several servers`,correct:!1},{text:`To even out the load, and so a leaving server's keys spread over many servers instead of one neighbour`,correct:!0},{text:`To make lookups take constant time`,correct:!1},{text:`To avoid hashing the keys at all`,correct:!1}]},{id:`workspace-partition-key`,topic:`sharding`,tags:[`sharding`],difficulty:`medium`,related:[`notion-sharding`],decks:[],version:1,retired:!1,distinctFrom:[`good-partition-key`],why:"With `workspace_id`, a workspace's blocks live on one shard, so a request\ntouches one database and can use a transaction there. `block_id` scatters a\npage over all shards, `created_at` makes the newest shard hot, and the\ncreator's id splits shared pages.",type:`choice`,question:`A document app stores pages as blocks. Most requests load many blocks of one
workspace. Which partition key fits?`,options:[{text:"`block_id`",correct:!1},{text:"`workspace_id`",correct:!0},{text:"`created_at`",correct:!1},{text:`The id of the user who created the block`,correct:!1}]},{id:`block-file-object`,topic:`storage`,tags:[`storage`,`databases`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`A database rewrites small pieces of its files in place with low latency,
which block devices provide. Object storage stores whole objects over HTTP:
great for files and backups, too slow and coarse for live database pages.`,type:`choice`,question:`Where should a database server keep its data files?`,options:[{text:`Block storage (a local SSD or a network volume like EBS)`,correct:!0},{text:`Object storage like S3`,correct:!1},{text:`A CDN`,correct:!1},{text:`The database's own logs only`,correct:!1}]},{id:`content-addressed-dedup`,topic:`storage`,tags:[`storage`,`data-structures`],difficulty:`medium`,related:[`file-storage`,`web-crawler`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How can a file sync service avoid storing the same bytes twice?`,back:`Split files into chunks and name each chunk by the **hash of its content**.
An identical chunk, from another user or another version of the file, has the
same name and is stored once; the client checks which hashes the server
lacks and uploads only those. The cost: tracking references before deleting
a chunk.`},{id:`durability-is-not-backup`,topic:`storage`,tags:[`storage`,`availability`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Versioning keeps previous versions after an overwrite or delete, and a
lifecycle rule can expire them after a while. Backups to a separate account
also protect against a compromised account.`,type:`cloze`,text:`Replication protects against lost disks, but not against a buggy job deleting
objects, because the delete is replicated too. Protect against that with
object {{0}}.`,blanks:[[`versioning`,`backups`,`snapshots`]]},{id:`egress-bill`,topic:`storage`,tags:[`storage`,`estimation`,`networking`],difficulty:`easy`,related:[`file-storage`,`pastebin`],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A file service sends 500 TB a month to users. If data transfer out costs
$0.05 per GB, what is the monthly egress bill?`,answer:25e3,unit:`dollars per month`,tolerance:1.5,solution:`500 TB = 500,000 GB. × $0.05 = **$25,000 a month**. Storing those bytes is
often much cheaper than sending them, which is why a CDN's lower bandwidth
price and caching matter for file and video services. (Prices vary by
provider and volume.)

Numbers: [Numbers to know](../docs/numbers/#cloud-costs).`},{id:`erasure-coding`,topic:`storage`,tags:[`storage`,`availability`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Erasure coding versus 3× replication for durable storage: what do you trade?`,back:`3× replication costs **200% extra** space but reads are simple and repairs
copy one replica. Erasure coding (for example 6 data + 3 parity pieces) costs
about **50% extra** and still survives 3 lost pieces, but reads and repairs
need several nodes and CPU to rebuild. So hot data is often replicated and
cold data erasure-coded.`},{id:`erasure-coding-raw-capacity`,topic:`storage`,tags:[`storage`,`estimation`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`erasure-coding`],type:`estimate`,question:`You store 1 PB of data with 10 + 4 erasure coding (each 10 data pieces get 4
parity pieces). How much raw disk do you need, before headroom?`,answer:1.4,unit:`PB raw`,tolerance:1.2,solution:`Each 10 units of data take 14 units of disk: 1 PB × 14 ÷ 10 = **1.4 PB**.
Three-way replication of the same data would take 3 PB.

Numbers: [Numbers to know](../docs/numbers/#powers-of-two-and-ten).`},{id:`hls-segments-cache`,topic:`storage`,tags:[`storage`,`caching`],difficulty:`easy`,related:[`video-streaming`],decks:[],version:1,retired:!1,distinctFrom:[],why:`A segment never changes once written, so it can be cached for a long time
with no invalidation. Every viewer of a popular video asks for the same files,
so the edge serves almost all of them.`,type:`choice`,question:`Why do HLS video segments cache so well on a CDN?`,options:[{text:`Each segment is a small, immutable file that is identical for every viewer`,correct:!0},{text:`Segments are encrypted per viewer`,correct:!1},{text:`Segments are generated live for each request`,correct:!1},{text:`CDNs store whole movies in one object`,correct:!1}]},{id:`hour-of-video`,topic:`storage`,tags:[`storage`,`estimation`],difficulty:`medium`,related:[`video-streaming`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`How much storage does one hour of video at 5 Mbit/s take?`,answer:2.25,unit:`GB`,tolerance:2,solution:`5 Mbit/s ÷ 8 = 0.625 MB/s. × 3,600 s = 2,250 MB ≈ **2.25 GB**. Video
services store several resolutions of each video, so the total is a few times
that.

Numbers: [Numbers to know](../docs/numbers/#sizes).`},{id:`metadata-vs-content`,topic:`storage`,tags:[`storage`,`databases`],difficulty:`easy`,related:[`pastebin`,`file-storage`],decks:[],version:1,retired:!1,distinctFrom:[`object-vs-block-storage`],type:`flip`,front:`A paste or file service stores both small facts (owner, expiry, size) and
large bodies. Where does each go, and why?`,back:`The **metadata** goes in a database, where it can be queried, indexed and
updated in transactions. The **content** goes in object storage, keyed by an
id the metadata row holds. Each store does what it is good at, and the
database stays small enough to fit in memory.`},{id:`multipart-upload`,topic:`storage`,tags:[`storage`],difficulty:`easy`,related:[`video-streaming`,`file-storage`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Without it, a network blip at 90% of a 5 GB upload means starting over. Parts
can also be uploaded with pre-signed URLs, one per part.`,type:`cloze`,text:`Large files go to S3 with {{0}}:
the file is sent in parts that upload in {{1}}, and a failed part is
retried on its own.`,blanks:[[`multipart upload`,`multipart`,`multi-part upload`],[`parallel`]]},{id:`object-vs-block-storage`,topic:`storage`,tags:[`storage`],difficulty:`easy`,related:[`file-storage`,`video-streaming`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Where do you store user-uploaded photos and videos, and why not on the app
servers' disks?`,back:`In **object storage** (S3, GCS): whole files by key over HTTP, with effectively
unlimited capacity, built-in durability and cheap per-GB pricing, served
through a CDN. Local disks are tied to one server, are lost with it and do not
scale out.`},{id:`presigned-upload`,topic:`storage`,tags:[`storage`,`api-design`],difficulty:`medium`,related:[`file-storage`,`video-streaming`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`How do pre-signed URLs let clients upload large files without the bytes
passing through your servers?`,back:`The client asks your API for an upload; the API checks who they are and what
they may upload, then **signs a URL** for one object key that expires in
minutes. The client **PUTs the file directly to object storage** with it. Your
servers handle a small request instead of gigabytes.`},{id:`storage-classes`,topic:`storage`,tags:[`storage`,`estimation`],difficulty:`easy`,related:[`video-streaming`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Object storage offers hot, infrequent-access and archive classes. What do the
cheaper ones cost you?`,back:`They are cheaper **per GB stored** but charge **per retrieval**, often have a
minimum storage duration, and archive classes can take **minutes to hours**
to return data. Lifecycle rules move old objects down automatically, so
rarely watched old videos or logs cost less.`},{id:`upload-completion-events`,topic:`storage`,tags:[`storage`,`queues`],difficulty:`easy`,related:[`file-storage`,`video-streaming`],decks:[],version:1,retired:!1,distinctFrom:[],why:`The client may crash, lie or lose its connection after uploading. The bucket
knows for certain, and a queue between it and the worker keeps the event
until it is processed.`,type:`choice`,question:`Clients upload straight to object storage with pre-signed URLs. How should
the backend learn that an upload finished?`,options:[{text:`Trust a "done" call from the client`,correct:!1},{text:`The bucket's event notification puts a message on a queue for a worker`,correct:!0},{text:`List the bucket every second`,correct:!1},{text:`Read the load balancer's logs`,correct:!1}]},{id:`ad-click-aggregator-transactional-sink`,topic:`streaming`,tags:[`streaming`,`consistency`],difficulty:`hard`,related:[`ad-click-aggregator`,`metrics-ingest`],decks:[],version:1,retired:!1,distinctFrom:[`checkpointed-state`,`at-least-once-needs-idempotency`,`offset-commit-timing`],why:`Uber's ad event pipeline checkpoints every two minutes instead of Flink's
default ten for this reason: the interval is how stale the aggregates may
be. A record UUID on each aggregate still lets sinks such as a database
deduplicate, for the readers outside the transaction.`,type:`flip`,front:`A Flink job's state is exactly-once thanks to checkpoints, but it writes
aggregates to a Kafka topic. How do you stop a crash from publishing the
same aggregate twice, and what does it cost?`,back:`Write the output in a **Kafka transaction** and **commit it only when the
checkpoint completes** (a two-phase commit). Downstream readers use
\`read_committed\`, so they never see output of a run that crashed; the job
replays from the checkpoint and writes it again. The cost is **delay**:
output becomes visible once per checkpoint interval.`},{id:`batch-is-fine`,topic:`streaming`,tags:[`streaming`],difficulty:`easy`,related:[`search-autocomplete`],decks:[],version:1,retired:!1,distinctFrom:[],why:`Suggestions that are a day old are still useful, and a batch job over a full
day of logs is simpler and cheaper. The others lose their value in minutes.`,type:`choice`,question:`Which job is fine as a daily batch rather than a stream?`,options:[{text:`Blocking a fraudulent card payment`,correct:!1},{text:`Alerting when error rates spike`,correct:!1},{text:`Rebuilding autocomplete suggestions from yesterday's query logs`,correct:!0},{text:`Showing what is trending in the last 5 minutes`,correct:!1}]},{id:`change-data-capture`,topic:`streaming`,tags:[`streaming`,`databases`,`consistency`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What is **change data capture** (CDC), and why use it to keep a search index
in sync?`,back:`CDC reads the database's own replication log (the binlog or WAL, e.g. with
Debezium) and publishes every committed row change as an event. The search
index is updated from those events, with **no dual writes** in the app that
could fail halfway, and in commit order.`},{id:`checkpointed-state`,topic:`streaming`,tags:[`streaming`,`resilience`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`A stream job keeps counts in memory. How does it recover after a crash
without double-counting?`,back:`It takes periodic **checkpoints** that store its state together with the
input **offsets** it had reached. After a crash it restores the last
checkpoint and replays input from those offsets, so state reflects each
event exactly once (Flink works this way). Output to other systems still
needs idempotent or transactional writes.`},{id:`consumers-beyond-partitions`,topic:`streaming`,tags:[`streaming`,`queues`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`Within a (classic) consumer group, each partition is read by exactly one
consumer, so the
partition count caps a group's parallelism; the other 8 sit idle as spares.
Choose the partition count with future consumers in mind. (Kafka 4.x share
groups relax this rule, at the cost of per-partition ordering.)`,type:`choice`,question:`A Kafka topic has 12 partitions, and a consumer group has 20 consumers. How
many of them receive messages?`,options:[{text:`12`,correct:!0},{text:`20`,correct:!1},{text:`8`,correct:!1},{text:`1`,correct:!1}]},{id:`event-time`,topic:`streaming`,tags:[`streaming`,`realtime`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Why do analytics windows usually use **event time** rather than processing
time?`,back:`Events arrive late: phones go offline, pipelines back up, jobs replay old
data. With processing time, a click from 12:00 that arrives at 12:07 is
counted in the wrong minute, and a replay gives different answers. Event time
assigns it by when it happened.`},{id:`kafka-ordering`,topic:`streaming`,tags:[`streaming`,`queues`],difficulty:`medium`,related:[`trending-topics`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`What ordering does Kafka guarantee, and how do you keep one user's events in
order?`,back:`Order is guaranteed **only within a partition**. Use the user id as the message
key: every event with the same key goes to the same partition, so one user's
events stay in order while different users are processed in parallel.`},{id:`kafka-retention`,topic:`streaming`,tags:[`streaming`,`queues`,`storage`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`Kafka keeps messages after consumers read them. What does that make possible?`,back:`Messages stay for a **retention period** (by time or size), whoever has read
them. So a new consumer can start from the beginning, a consumer with a bug
can **rewind and reprocess**, and several services read the same data at
their own pace.`},{id:`kappa-reprocessing`,topic:`streaming`,tags:[`streaming`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`The log is the source of truth, kept long enough to replay. Lambda
architecture instead runs a batch layer beside the stream, which means writing
the same logic twice.`,type:`choice`,question:`In a Kappa architecture (stream processing only, no separate batch layer),
how do you recompute results after fixing a bug?`,options:[{text:`Replay the retained log through the fixed job into a new output, then switch readers over`,correct:!0},{text:`Run a separate batch job over the database`,correct:!1},{text:`Ask producers to resend their events`,correct:!1},{text:`It is not possible; results stay wrong`,correct:!1}]},{id:`late-event-options`,topic:`streaming`,tags:[`streaming`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`watermarks`],type:`flip`,front:`An event arrives after its window's result was already emitted. What can a
stream job do with it?`,back:`**Drop it** (fine for approximate dashboards); keep windows open for an
**allowed lateness** and emit an updated result; or send it to a **side
output** that a batch job uses to correct the numbers later. Each trades
accuracy for state and complexity.`},{id:`log-compaction`,topic:`streaming`,tags:[`streaming`,`storage`],difficulty:`medium`,related:[`collaborative-docs`],decks:[],version:1,retired:!1,distinctFrom:[`kafka-retention`],why:`Useful for changelogs and state: a new service rebuilds a full table by
reading the compacted topic. A message with a null value (a tombstone) deletes
the key.`,type:`cloze`,text:`A Kafka topic with {{0}} keeps at least the latest
message for each key and removes older ones, so the topic stays a complete
snapshot of current values.`,blanks:[[`log compaction`,`compaction`]]},{id:`offset-commit-timing`,topic:`streaming`,tags:[`streaming`,`queues`],difficulty:`medium`,related:[`job-queue`,`web-crawler`],decks:[],version:1,retired:!1,distinctFrom:[`at-least-once-needs-idempotency`],type:`flip`,front:`A Kafka consumer can commit its offset before or after processing a message.
What does each give you?`,back:`**Commit after processing**: a crash in between reprocesses the message, so
**at-least-once** (consumers must be idempotent). **Commit before**: a crash
in between skips it, so **at-most-once**. Pick by which is worse for you: a
duplicate or a lost event.`},{id:`partitions-for-throughput`,topic:`streaming`,tags:[`streaming`,`estimation`],difficulty:`easy`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A topic must take 300 MB/s, and one consumer instance can process about
10 MB/s. How many partitions does the topic need so consumers keep up?`,answer:30,unit:`partitions`,tolerance:1.5,solution:`You need 300 ÷ 10 = 30 consumers, and within a consumer group each partition
is read by at most one consumer, so the topic needs at least **30 partitions**. Add headroom,
because adding partitions later moves keys to other partitions.

Numbers: [Numbers to know](../docs/numbers/#servers-and-data-stores).`},{id:`pre-aggregate-counts`,topic:`streaming`,tags:[`streaming`,`databases`],difficulty:`medium`,related:[`view-counting`,`metrics-ingest`],decks:[],version:1,retired:!1,distinctFrom:[],type:`flip`,front:`A million view events a second must update per-video counts. Why aggregate in
the stream before writing to a database?`,back:`The stream job sums views per video in memory and writes **one update per
video per window** (say every 10 seconds) instead of one per event. Writes drop
by orders of magnitude, and hot videos no longer hammer a single row. The
counts lag by up to one window.`},{id:`rebalance-effects`,topic:`streaming`,tags:[`streaming`,`queues`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],why:`A partition's new owner starts from its committed offset, so work done but
not yet committed is done again. Frequent commits and idempotent processing
keep that cheap.`,type:`choice`,question:`A consumer joins a Kafka consumer group and partitions are rebalanced. What
can that cause?`,options:[{text:`Messages are deleted from the topic`,correct:!1},{text:`A short pause, and reprocessing of messages handled since the last committed offset`,correct:!0},{text:`Partitions lose their order`,correct:!1},{text:`Producers must stop until it ends`,correct:!1}]},{id:`retention-storage`,topic:`streaming`,tags:[`streaming`,`estimation`,`storage`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[],type:`estimate`,question:`A Kafka cluster takes 50 MB/s, keeps data for 7 days, and stores 3 replicas.
How much disk does that need?`,answer:91,unit:`TB`,tolerance:1.5,solution:`50 MB/s × 86,400 s = 4,320,000 MB ≈ 4.32 TB a day. × 7 days ≈ 30.2 TB.
× 3 replicas ≈ **91 TB**, before compression and free-space headroom.

Numbers: [Numbers to know](../docs/numbers/#seconds-in-a-day-month-and-year).`},{id:`session-window`,topic:`streaming`,tags:[`streaming`,`realtime`],difficulty:`medium`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`tumbling-window`],why:`Session windows have no fixed length: each closes after a gap of inactivity,
so visits of 2 minutes and 3 hours are both one session. Fixed windows would
cut visits at arbitrary clock boundaries.`,type:`choice`,question:`You want to group each user's clicks into visits that end after 30 minutes
without a click. Which window fits?`,options:[{text:`Tumbling window of 30 minutes`,correct:!1},{text:`Sliding window of 30 minutes`,correct:!1},{text:`Session window with a 30-minute gap`,correct:!0},{text:`One global window`,correct:!1}]},{id:`tumbling-window`,topic:`streaming`,tags:[`streaming`],difficulty:`easy`,related:[`view-counting`],decks:[`sample`],version:1,retired:!1,distinctFrom:[],type:`cloze`,text:`Counting events in fixed, non-overlapping one-minute buckets (12:00–12:01,
12:01–12:02, …) uses a {{0}} window. A
"last 5 minutes, updated every minute" count uses a {{1}}
window.`,blanks:[[`tumbling`,`tumbling window`,`fixed`,`fixed window`],[`sliding`,`sliding window`,`hopping`,`hopping window`]]},{id:`watermarks`,topic:`streaming`,tags:[`streaming`],difficulty:`hard`,related:[],decks:[],version:1,retired:!1,distinctFrom:[`event-time`],why:`When the watermark passes the end of a window, the window's result is
emitted. A watermark that waits longer is more complete but delays results.`,type:`cloze`,text:`A stream processor's running estimate that no more events older than time T
will arrive is called a {{0}}. Events older than it that arrive anyway
are {{1}}.`,blanks:[[`watermark`],[`late events`,`late event`,`late data`,`stragglers`]]}]};function p(e){return e.text.replace(/\{\{(\d+)\}\}/g,(t,n)=>e.blanks[Number(n)]?.[0]??``)}function m(e){return e.toLowerCase().normalize(`NFKD`).replace(/[̀-ͯ]/g,``).replace(/(?<!\d)\.|\.(?!\d)/g,` `).replace(/[^a-z0-9.]+/g,` `).trim()}function h(e,t,n){let r=m(n).replace(/s$/,``);return(e.blanks[t]??[]).some(e=>m(e).replace(/s$/,``)===r&&r!==``)}function g(e,t){return!(t>0)||!Number.isFinite(t)?!1:t>=e.answer/e.tolerance&&t<=e.answer*e.tolerance}var _={k:1e3,K:1e3,thousand:1e3,M:1e6,mn:1e6,million:1e6,B:1e9,bn:1e9,billion:1e9,T:0xe8d4a51000,trillion:0xe8d4a51000};function v(e){let t=/^\s*([+-]?)(\d{1,3}(?:[, _]\d{3})+|\d*\.?\d+)(?:[eE]([+-]?\d+))?\s*([A-Za-z]+)?\s*$/.exec(e);if(!t)return;let[,n,r,i,a]=t,o=1;if(a!==void 0){if(!Object.prototype.hasOwnProperty.call(_,a))return;o=_[a]}let s=Number(r.replace(/[, _]/g,``))*10**Number(i??0)*o*(n===`-`?-1:1);return Number.isFinite(s)?s:void 0}function y(e,t,n){let r=t/e.answer,i=r>1?`high`:r<1?`low`:`exact`;return{correct:n?Number.isFinite(t)&&t>=n.low&&t<=n.high:g(e,t),factor:r>=1?r:1/r,direction:i}}function b(e){return e<10?String(Math.round(e*10)/10):Math.round(e).toLocaleString(`en-US`)}function x(e){return e.toLocaleString(`en-US`,{maximumSignificantDigits:Math.min(21,Math.max(3,String(Math.round(e)).length))})}function S(e){let t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return t>>>0}function C(e){let t=e;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function w(e,t=0){let n=e.options.map((e,t)=>t),r=C(S(`${e.id}#${t}`));for(let e=n.length-1;e>0;e--){let t=Math.floor(r()*(e+1));[n[e],n[t]]=[n[t],n[e]]}return n}function T(e,t){let n=e.blanks.map((n,r)=>h(e,r,t[r]??``));return{correct:n.every(Boolean),gaps:n}}var E=n();function D({ids:e}){let t=(0,d.useMemo)(()=>{let t=new Map(f.cards.map(e=>[e.id,e]));return e.map(e=>t.get(e)).filter(e=>e!==void 0&&!e.retired)},[e]);return t.length?(0,E.jsxs)(`section`,{"aria-label":`Quick check`,"data-block":`quiz`,className:`space-y-3 rounded-brutal border-bw-2 border-ink bg-surface p-4 shadow-brutal-sm`,children:[(0,E.jsxs)(`p`,{className:`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-ink`,children:[(0,E.jsx)(s,{size:14,"aria-hidden":`true`}),`Quick check`,t.length>1&&(0,E.jsxs)(`span`,{className:`font-normal normal-case tracking-normal text-muted`,children:[`· `,t.length,` questions`]})]}),t.map((e,t)=>(0,E.jsx)(`div`,{"data-card-id":e.id,"data-card-type":e.type,className:t?`border-t-bw-1 border-dashed border-ink/30 pt-3`:``,children:(0,E.jsx)(O,{card:e})},e.id))]}):null}function O({card:e}){switch(e.type){case`flip`:return(0,E.jsx)(j,{card:e});case`choice`:return(0,E.jsx)(M,{card:e});case`estimate`:return(0,E.jsx)(N,{card:e});case`cloze`:return(0,E.jsx)(P,{card:e})}}function k({correct:e,children:n,explanation:r}){return(0,E.jsxs)(`div`,{role:`status`,className:`mt-3 space-y-2`,children:[(0,E.jsxs)(`p`,{className:`flex items-start gap-2 text-sm font-semibold ${e?`text-green-700 dark:text-green-400`:`text-red-700 dark:text-red-300`}`,children:[e?(0,E.jsx)(t,{size:17,className:`mt-0.5 shrink-0`,"aria-hidden":`true`}):(0,E.jsx)(c,{size:17,className:`mt-0.5 shrink-0`,"aria-hidden":`true`}),(0,E.jsx)(`span`,{children:n})]}),r]})}function A({card:e}){return e.why?(0,E.jsxs)(`div`,{className:`rounded-sm border-bw-1 border-ink/30 bg-paper p-3`,children:[(0,E.jsx)(`p`,{className:i,children:`Why`}),(0,E.jsx)(`div`,{className:`mt-1`,children:(0,E.jsx)(u,{source:e.why})})]}):null}function j({card:e}){let[t,n]=(0,d.useState)(!1);return(0,E.jsxs)(E.Fragment,{children:[(0,E.jsx)(u,{source:e.front}),t?(0,E.jsxs)(`div`,{role:`status`,className:`mt-3 space-y-2`,children:[(0,E.jsx)(`p`,{className:i,children:`Answer`}),(0,E.jsx)(u,{source:e.back}),(0,E.jsx)(A,{card:e})]}):(0,E.jsx)(`button`,{type:`button`,onClick:()=>n(!0),className:`mt-3 ${a}`,children:`Think, then show the answer`})]})}function M({card:e}){let t=(0,d.useMemo)(()=>w(e),[e]),[n,r]=(0,d.useState)(void 0),i=n!==void 0;return(0,E.jsxs)(E.Fragment,{children:[(0,E.jsx)(u,{source:e.question}),(0,E.jsx)(`div`,{role:`group`,"aria-label":`Options`,className:`mt-3 grid gap-2`,children:t.map(t=>{let a=e.options[t],o=i?a.correct?`bg-pass/25`:t===n?`bg-pop-pink/30`:`bg-surface opacity-70`:`bg-surface hover:bg-pop-yellow/20`;return(0,E.jsx)(`button`,{type:`button`,disabled:i,"aria-pressed":t===n,onClick:()=>r(t),className:`rounded-sm border-bw-1 border-ink px-3 py-2 text-left text-sm text-ink ${o} disabled:cursor-default`,children:(0,E.jsx)(l,{source:a.text})},t)})}),i&&(0,E.jsx)(k,{correct:e.options[n].correct,explanation:(0,E.jsx)(A,{card:e}),children:e.options[n].correct?`Right.`:`Not quite: the highlighted option is the answer.`})]})}function N({card:e}){let t=(0,d.useId)(),[n,r]=(0,d.useState)(``),[i,a]=(0,d.useState)(void 0),s=n.trim()!==``&&v(n)===void 0,c=e=>{e.preventDefault();let t=v(n);t!==void 0&&a(t)},l=i===void 0?void 0:y(e,i);return(0,E.jsxs)(E.Fragment,{children:[(0,E.jsx)(u,{source:e.question}),(0,E.jsxs)(`form`,{onSubmit:c,className:`mt-3 flex flex-wrap items-center gap-2`,children:[(0,E.jsxs)(`label`,{htmlFor:t,className:`sr-only`,children:[`Your estimate in `,e.unit]}),(0,E.jsx)(`input`,{id:t,inputMode:`decimal`,autoComplete:`off`,value:n,disabled:l!==void 0,onChange:e=>r(e.target.value),placeholder:`e.g. 2.5k`,"aria-invalid":s,className:`w-36 ${o}`}),(0,E.jsx)(`span`,{className:`text-sm text-ink/80`,children:e.unit}),l===void 0&&(0,E.jsx)(`button`,{type:`submit`,disabled:v(n)===void 0,className:`inline-flex items-center gap-1.5 text-sm font-bold px-3 py-2 sm:py-1.5 rounded-sm border-bw-1 border-ink bg-pop-yellow text-on-accent shadow-brutal-sm hover:shadow-brutal-md transition-[translate,transform,box-shadow,background-color,border-color] duration-d1 hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:translate-none disabled:shadow-none disabled:opacity-50`,children:`Check`})]}),s&&(0,E.jsx)(`p`,{className:`mt-1 text-xs text-muted`,children:`A number, like 2300, 2.3k or 5M.`}),l&&(0,E.jsxs)(k,{correct:l.correct,explanation:(0,E.jsxs)(E.Fragment,{children:[(0,E.jsxs)(`div`,{className:`rounded-sm border-bw-1 border-ink/30 bg-paper p-3`,children:[(0,E.jsx)(`p`,{className:`text-[11px] font-bold uppercase tracking-[0.08em] text-muted`,children:`Worked out`}),(0,E.jsx)(`div`,{className:`mt-1`,children:(0,E.jsx)(u,{source:e.solution})})]}),(0,E.jsx)(A,{card:e})]}),children:[l.correct?l.factor<=1.1?`Correct`:`Close enough`:`About ${b(l.factor)}× too ${l.direction}`,`: the answer is about `,x(e.answer),` `,e.unit,`.`]})]})}function P({card:e}){let t=(0,d.useId)(),[n,r]=(0,d.useState)(()=>e.blanks.map(()=>``)),[i,a]=(0,d.useState)(void 0),s=(0,d.useMemo)(()=>e.text.replace(/\{\{(\d+)\}\}/g,(e,t)=>`**[ ${Number(t)+1} ]**`),[e.text]);return(0,E.jsxs)(E.Fragment,{children:[(0,E.jsx)(u,{source:s}),(0,E.jsxs)(`form`,{onSubmit:t=>{t.preventDefault(),a(T(e,n))},className:`mt-3 flex flex-wrap items-center gap-2`,children:[e.blanks.map((e,a)=>(0,E.jsxs)(`span`,{className:`inline-flex items-center gap-1`,children:[(0,E.jsx)(`label`,{htmlFor:`${t}-${a}`,className:`text-sm font-semibold tabular-nums text-ink/80`,children:a+1}),(0,E.jsx)(`input`,{id:`${t}-${a}`,autoComplete:`off`,value:n[a],disabled:i!==void 0,onChange:e=>r(t=>t.map((t,n)=>n===a?e.target.value:t)),"aria-invalid":i?!i.gaps[a]:void 0,className:`w-36 ${o}`})]},a)),!i&&(0,E.jsx)(`button`,{type:`submit`,disabled:n.some(e=>!e.trim()),className:`inline-flex items-center gap-1.5 text-sm font-bold px-3 py-2 sm:py-1.5 rounded-sm border-bw-1 border-ink bg-pop-yellow text-on-accent shadow-brutal-sm hover:shadow-brutal-md transition-[translate,transform,box-shadow,background-color,border-color] duration-d1 hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:translate-none disabled:shadow-none disabled:opacity-50`,children:`Check`})]}),i&&(0,E.jsx)(k,{correct:i.correct,explanation:(0,E.jsxs)(E.Fragment,{children:[(0,E.jsxs)(`div`,{className:`rounded-sm border-bw-1 border-ink/30 bg-paper p-3`,children:[(0,E.jsx)(`p`,{className:`text-[11px] font-bold uppercase tracking-[0.08em] text-muted`,children:`Answer`}),(0,E.jsx)(`div`,{className:`mt-1`,children:(0,E.jsx)(u,{source:p(e)})})]}),(0,E.jsx)(A,{card:e})]}),children:i.correct?`Right.`:`${i.gaps.filter(Boolean).length} of ${i.gaps.length} right.`})]})}export{D as default};