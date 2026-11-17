var e=Object.assign({"../practice/problems/ad-click-aggregator/given.proschi":`title "Ad Click Aggregator" "Counts every ad impression and click exactly once, for advertiser dashboards and budgets"

# The budget service is a REST API that also consumes ad records from Kafka.
type BudgetService extends [REST API] {
  op write AdAggregate, AdEvent
}

app        "Uber Eats App"     [Actor]         "Reports an event for every ad shown (impression) and tapped (click)"
advertiser "Advertiser"        [Actor]         "A restaurant's ads dashboard: impressions, clicks and spend per campaign"
budget     "Ad Budget Service" [BudgetService] x2 @billing "Spends each campaign's budget and paces its ads; already exists"
ledger     "Budget Ledger"     [PostgreSQL]    x2 @billing "Spend per campaign, and every record UUID already applied; already exists"

budget -> ledger : SQL

traffic {
  "Record event"       20k rps
  "Aggregate events"   20k rps
  "Publish aggregates" 500 rps
  "Checkpoint"         1 rps
  "Load aggregates"    500 rps
  "Update budget"      500 rps
  "View report"        1k rps
}

requirements {
  p99 "Record event" < 60ms
  p99 "Aggregate events" < 50ms
  p99 "Update budget" < 100ms
  p99 "View report" < 150ms
  availability "Record event" >= 99.95%
  availability "View report" >= 99.9%
  durable "Record event"
  durable "Publish aggregates"
  survive any node failure
  cost <= 9000 usd/month
}

capacity {
  pinot reads 2k rps writes 2k rps latency 20ms cost 600 usd/month
}

test "Recording an event only appends it to Kafka" {
  "Record event" starts at app
  "Record event" uses PRODUCE on events before responding
  "Record event" never calls any database or any analytics or budget
  "Record event" responds 2xx
}

test "Events are aggregated in the stream, in memory" {
  "Aggregate events" starts at events
  "Aggregate events" never calls any database or any analytics or budget
}

test "Aggregates are committed only after a checkpoint" {
  "Publish aggregates" writes aggregates before responding
  "Checkpoint" uses PUT on any storage before aggregates
  "Checkpoint" uses Commit on aggregates after any storage
}

test "Pinot and the budget read only committed aggregates" {
  "Load aggregates" starts at aggregates
  "Load aggregates" uses UPSERT on pinot
  "Update budget" starts at aggregates
  "Update budget" calls budget
  no path from events to pinot
  no path from events to budget
}

test "Dashboards query aggregates in Pinot, never raw events" {
  "View report" starts at advertiser
  "View report" calls any service before pinot
  "View report" never calls events
  no path from advertiser to pinot
}
`,"../practice/problems/ad-click-aggregator/solution.proschi":`import "problem.proschi"

lb          "Load Balancer"         [AWS Load Balancer] x2 @edge
ingest      "Ad Event Ingest"       [Go]                x16 @ingest "Validates the event's shape and appends it to Kafka, keyed by ad"
events      "Mobile Ad Events"      [Kafka]             x3 @ingest "Raw impressions and clicks, partitioned by ad, kept 3 days"
flink       "Aggregation Job"       [Java]              x16 @stream "Flink: drops invalid and duplicate events, counts per ad in one-minute tumbling windows"
checkpoints "Checkpoint Store"      [Object Storage]    x2 @stream "Flink's checkpoints: window state, dedup keys and Kafka offsets"
aggregates  "Ad Aggregates"         [Kafka]             x2 @stream "One record per ad and minute, written in Kafka transactions"
pinot       "Apache Pinot"          [Data Warehouse]    x3 @olap "Real-time OLAP tables of the aggregates, upserted by record UUID"
reports     "Advertiser Report API" [REST API]          x3 @olap "Answers dashboard queries from Pinot"

app        -> lb          : HTTPS
advertiser -> lb          : HTTPS
lb         -> ingest      : HTTP
lb         -> reports     : HTTP
ingest     -> events      : produce
events     -> flink       : consume
flink      -> checkpoints : snapshots
flink      -> aggregates  : transactional produce
aggregates -> pinot       : read_committed ingestion
aggregates -> budget      : read_committed consume
reports    -> pinot       : SQL

entity AdAggregate in pinot "Clicks and impressions of one ad in one minute" {
  recordUuid  string key
  adId        string
  campaignId  string
  minute      time
  impressions int
  clicks      int
}

decision "Append to Kafka, aggregate later" {
  because "The app's request only produces an event; validation, deduplication and counting run in the stream and can fall behind or restart without losing an event or slowing the app"
  rejected "Increment counters in the request" "20k database writes a second on the app's path, and a crash between the write and the answer double-counts on retry"
}
decision "One-minute tumbling windows per ad" {
  because "20k events a second become one record per ad and minute, about 500 a second: Pinot and the budget service take 40 times fewer writes, and hourly or daily reports roll the minutes up"
  rejected "Load every raw event into Pinot" "Pinot would take 20k writes a second and every dashboard query would sum millions of rows"
}
decision "Commit aggregates with the checkpoint" {
  because "Flink writes each window's records into a Kafka transaction and commits it only once the checkpoint holding its state and offsets is durable; a crash before that aborts the transaction and the job replays from the last checkpoint, so no record is counted twice"
  rejected "Publish each window as it closes" "After a crash the job replays events whose aggregates were already published, and advertisers are charged twice"
}
decision "Checkpoint every two minutes" because "Readers see aggregates only once committed, so the checkpoint interval is the pipeline's delay: two minutes instead of Flink's default ten, short enough for pacing and dashboards"
decision "A record UUID on every aggregate" {
  because "Pinot upserts by it, the budget service applies each one once and Hive deduplicates by it, so a record that is delivered twice is still counted once"
  rejected "Trust exactly-once delivery alone" "A consumer can still crash after applying a record and before committing its offset"
}
decision "Partition by ad, size for the event rate" because "Every event of an ad goes to the same Kafka partition and Flink task, which holds that ad's window and dedup keys; the ingest and aggregation tiers are sized for 20k events a second, the sinks for 500 aggregates"

usecase "Record event" "The app reports an impression or a click" {
  app     -> lb     : POST /ad-events json {"type": "click", "adId": "ad_8812", "eventId": "e_51f0"}
  lb      -> ingest : POST /ad-events
  ingest  -> events : PRODUCE mobile-ad-events key ad_8812
  events --> ingest : ack
  ingest --> lb     : 202
  lb     --> app    : 202
}

usecase "Aggregate events" "The aggregation job counts an event into its ad's current window" {
  events -> flink  : AdEvent click ad_8812 e_51f0
  flink --> events : offset kept in the next checkpoint
}

usecase "Publish aggregates" "A window closes; its record goes into the open Kafka transaction" {
  flink       -> aggregates : PRODUCE ad-aggregates {"adId": "ad_8812", "minute": "12:04", "clicks": 37, "impressions": 2210}
  aggregates --> flink      : ack, uncommitted
}

usecase "Checkpoint" "Every two minutes: snapshot the state, then commit the transaction" {
  flink        -> checkpoints : PUT windows, dedup keys and offsets
  checkpoints --> flink       : ok
  flink        -> aggregates  : COMMIT transaction
  aggregates  --> flink       : committed
}

usecase "Load aggregates" "Pinot ingests committed aggregates" {
  aggregates -> pinot      : UPSERT ad_aggregates by recordUuid
  pinot     --> aggregates : offset committed
}

usecase "Update budget" "The budget service spends a campaign's budget once per record" {
  aggregates -> budget     : AdAggregate ad_8812 12:04 clicks 37
  budget     -> ledger     : INSERT applied record ON CONFLICT DO NOTHING, UPDATE spend
  ledger    --> budget     : 1 row
  budget    --> aggregates : offset committed
}

usecase "View report" "An advertiser opens the campaign dashboard" {
  advertiser -> lb         : GET /campaigns/c_42/report?range=7d
  lb         -> reports    : GET /campaigns/c_42/report?range=7d
  reports    -> pinot      : SELECT SUM(clicks), SUM(impressions) GROUP BY day
  pinot     --> reports    : rows
  reports   --> lb         : 200 {"clicks": 1840, "impressions": 96112}
  lb        --> advertiser : 200 {"clicks": 1840, "impressions": 96112}
}
`,"../practice/problems/api-gateway/given.proschi":`title "Uber API Gateway" "One edge tier in front of many services: authenticates, blocks and routes every call from the rider app"

rider   "Rider App"       [Mobile App] "Every call the app makes goes to the edge"
auth    "Auth Service"    [Service]    x3 @Identity "Validates a session token and returns who it belongs to"
pricing "Pricing Service" [Service]    x6 @Pricing "Fare estimates"
trips   "Trips Service"   [Service]    x3 @Trips "Creates trip requests"
users   "Users Service"   [Service]    x3 @Users "Rider profiles"

capacity {
  pricing 10k rps
  trips   5k rps
  users   10k rps
}

traffic {
  "Get fare estimate" 30k rps mix "Session cached" 93%, "Session not cached" 5%, "Blocked" 2%
  "Request trip"      4k rps  mix "Session cached" 95%, "Session not cached" 5%
  "Get rider profile" 6k rps  mix "Session cached" 95%, "Session not cached" 5%
}

requirements {
  p99 "Get fare estimate" < 100ms
  p99 "Request trip" < 100ms
  p99 "Get rider profile" < 100ms
  availability >= 99.95%
  survive any node failure
  cost <= 2800 usd/month
}

test "Every call enters through the edge" {
  "Get fare estimate" starts at rider
  "Request trip" starts at rider
  "Get rider profile" starts at rider
  "Get fare estimate" calls any loadbalancer before any gateway
  "Get fare estimate" calls any gateway before pricing
  "Request trip" calls any gateway before trips
  "Get rider profile" calls any gateway before users
  no path from rider to any service
}

test "Sessions are checked from a cache" {
  "Get fare estimate" calls any cache before auth
  "Request trip" calls any cache before auth
  "Get rider profile" calls any cache before auth
  "Get fare estimate" scenario "Session cached" never calls auth
  "Request trip" scenario "Session cached" never calls auth
  "Get rider profile" scenario "Session cached" never calls auth
  "Get fare estimate" scenario "Session not cached" calls auth
  "Get fare estimate" scenario "Session not cached" uses SET on any cache after auth
  "Request trip" scenario "Session not cached" uses SET on any cache after auth
  "Get rider profile" scenario "Session not cached" uses SET on any cache after auth
}

test "The session is checked before the call is routed" {
  "Get fare estimate" calls any cache before pricing
  "Request trip" calls any cache before trips
  "Get rider profile" calls any cache before users
  pricing never calls auth
  trips never calls auth
  users never calls auth
}

test "Blocked riders never reach a backend" {
  "Get fare estimate" scenario "Blocked" never calls pricing
  "Get fare estimate" scenario "Blocked" responds 403
}
`,"../practice/problems/api-gateway/solution.proschi":`import "problem.proschi"

lb       "Load Balancer" [AWS Load Balancer] x2 @Edge "Spreads app connections over the gateway pool and drops unhealthy instances"
gateway  "Edge Gateway"  [API Gateway]       x7 @Edge "Stateless instances built from the API config: protocol, middleware, routing"
sessions "Edge Cache"    [Redis]             x2 @Edge "Recently validated sessions and short-term bans, each with a TTL"

rider   -> lb       : HTTPS
lb      -> gateway  : HTTP
gateway -> sessions : RESP
gateway -> auth     : Thrift
gateway -> pricing  : Thrift
gateway -> trips    : Thrift
gateway -> users    : Thrift

entity Session in sessions "A token the auth service validated recently" {
  token   string key
  user_id string
  expires time
}

entity Ban in sessions "A rider or app version blocked by fraud and security systems" {
  user_id string key
  expires time
}

decision "One edge tier for every call" {
  because "Authentication, bans, rate limits and routing are written once, as middleware, instead of in every backend service"
  rejected "Apps call each service directly" "Every team re-implements auth and limits, and the apps must know the address of every service"
}
decision "Sessions served from a cache" {
  because "Most calls carry a token validated seconds ago; a 1 ms cache read replaces a call to the auth service, which only sees the misses"
  rejected "Ask the auth service on every call" "40k checks a second against a service sized for a few thousand: it saturates and every endpoint slows with it"
}
decision "A stateless gateway pool behind a load balancer" {
  because "Any instance can serve any call, so the pool scales by adding instances and survives losing one"
  rejected "A pool sized for the average load" "Losing one instance pushes the rest past 100% and the whole app goes down with it"
}

usecase "Get fare estimate" "A rider enters a destination and sees a price" {
  rider   -> lb       : GET /v1/fare-estimate
  lb      -> gateway  : GET /v1/fare-estimate
  gateway -> sessions : MGET session:{token} ban:{user}

  alt "Session cached" when "the token was validated recently and the rider is not blocked" {
    sessions --> gateway : user 42
    gateway   -> pricing : EstimateFare(pickup, dropoff)
    pricing  --> gateway : fare
    gateway  --> lb      : 200 fare
    lb       --> rider   : 200 fare
  } alt "Session not cached" when "no cached session for this token" {
    sessions --> gateway  : nil
    gateway   -> auth     : ValidateToken(token)
    auth     --> gateway  : user 42
    gateway   -> sessions : SET session:{token} EX 300
    gateway   -> pricing  : EstimateFare(pickup, dropoff)
    pricing  --> gateway  : fare
    gateway  --> lb       : 200 fare
    lb       --> rider    : 200 fare
  } alt "Blocked" when "a short-term ban for this rider is in the cache" {
    sessions --> gateway : banned
    gateway  --> lb      : 403 blocked
    lb       --> rider   : 403 blocked
  }
}

usecase "Request trip" "A rider confirms the ride" {
  rider   -> lb       : POST /v1/trips
  lb      -> gateway  : POST /v1/trips
  gateway -> sessions : MGET session:{token} ban:{user}

  alt "Session cached" when "the token was validated recently" {
    sessions --> gateway : user 42
    gateway   -> trips   : CreateTrip(user 42, pickup, dropoff)
    trips    --> gateway : trip 9001
    gateway  --> lb      : 201 trip 9001
    lb       --> rider   : 201 trip 9001
  } alt "Session not cached" when "no cached session for this token" {
    sessions --> gateway  : nil
    gateway   -> auth     : ValidateToken(token)
    auth     --> gateway  : user 42
    gateway   -> sessions : SET session:{token} EX 300
    gateway   -> trips    : CreateTrip(user 42, pickup, dropoff)
    trips    --> gateway  : trip 9001
    gateway  --> lb       : 201 trip 9001
    lb       --> rider    : 201 trip 9001
  }
}

usecase "Get rider profile" "The app loads the rider's name, rating and saved places" {
  rider   -> lb       : GET /v1/me
  lb      -> gateway  : GET /v1/me
  gateway -> sessions : MGET session:{token} ban:{user}

  alt "Session cached" when "the token was validated recently" {
    sessions --> gateway : user 42
    gateway   -> users   : GetProfile(user 42)
    users    --> gateway : profile
    gateway  --> lb      : 200 profile
    lb       --> rider   : 200 profile
  } alt "Session not cached" when "no cached session for this token" {
    sessions --> gateway  : nil
    gateway   -> auth     : ValidateToken(token)
    auth     --> gateway  : user 42
    gateway   -> sessions : SET session:{token} EX 300
    gateway   -> users    : GetProfile(user 42)
    users    --> gateway  : profile
    gateway  --> lb       : 200 profile
    lb       --> rider    : 200 profile
  }
}
`,"../practice/problems/cdn-tiered-cache/given.proschi":`title "Tiered CDN Cache" "Edge data centers fill their caches from an upper tier near the origin, not from the origin"

visitor "Visitor"    [Actor]
owner   "Site Owner" [Actor]
origin  "Origin"     [Service] x4 @customer "The customer's web servers in one cloud region: slow, and paid for by every byte they send"

capacity {
  origin 1k rps latency 50ms cost 500 usd/month
}

traffic {
  "Fetch asset" 50k rps mix "Edge hit" 90%, "Upper-tier hit" 6%, "Upper-tier miss" 4%
  "Purge"       50 rps
}

requirements {
  p99 "Fetch asset" < 150ms
  availability "Fetch asset" >= 99.99%
  survive any node failure
  cost <= 3500 usd/month
}

test "Edge misses go to the upper tier, not the origin" {
  "Fetch asset" starts at visitor
  "Fetch asset" calls edge before upper
  "Fetch asset" calls upper before origin
  "Fetch asset" scenario "Edge hit" never calls upper or origin
  "Fetch asset" scenario "Upper-tier hit" never calls origin
}

test "Only the upper tier talks to the origin" {
  no path from visitor to origin
  no path from edge to origin
  in "Fetch asset" upper calls origin
}

test "A purge clears the upper tier before the edge" {
  "Purge" starts at owner
  "Purge" uses PURGE on upper before edge
  "Purge" uses PURGE on edge
  "Purge" never calls origin
}
`,"../practice/problems/cdn-tiered-cache/solution.proschi":`import "problem.proschi"

edge  "Edge Data Centers" [Cloudflare] x2 @cdn "The lower tier: every data center near visitors, each with its own cache"
upper "Upper Tier"        [Cloudflare] x2 @cdn "A few data centers close to the origin: the only ones that fill from it"
purge "Purge API"         [REST API]   x2 @cdn "Takes purge requests and clears both tiers"

visitor -> edge   : HTTPS
edge    -> upper  : cache fill
upper   -> origin : HTTPS
owner   -> purge  : HTTPS
purge   -> upper  : purge
purge   -> edge   : purge

decision "Edge data centers fill from an upper tier, not from the origin" {
  because "Hundreds of edge caches each miss on the same asset; an upper tier near the origin misses on it once, so 60% of edge misses never reach the origin"
  rejected "Every data center fills from the origin" "The origin sees each asset's first request from every data center: 2.5 times the requests it gets behind an upper tier"
  rejected "Add origin servers" "Pays the cloud for servers and egress that an upper-tier hit makes unnecessary"
}
decision "Two upper-tier data centers, a primary and a fallback" {
  because "Losing an upper-tier data center must not send every edge miss to the origin at once"
  rejected "Fall back to the origin when the upper tier is down" "Turns an upper-tier outage into an origin overload"
}
decision "Purge the upper tier first" because "An edge that misses between the two purges would otherwise refill the old copy from the upper tier"

usecase "Fetch asset" "A visitor requests a cacheable asset" {
  visitor -> edge : GET /assets/hero.jpg

  alt "Edge hit" when "the visitor's data center has the asset" {
    edge --> visitor : 200 cached
  } alt "Upper-tier hit" when "another data center already filled the upper tier" {
    edge   -> upper   : GET /assets/hero.jpg
    upper --> edge    : 200 cached
    edge  --> visitor : 200
  } alt "Upper-tier miss" when "no data center has the asset" {
    edge    -> upper   : GET /assets/hero.jpg
    upper   -> origin  : GET /assets/hero.jpg
    origin --> upper   : 200 Cache-Control max-age=86400
    upper  --> edge    : 200
    edge   --> visitor : 200
  }
}

usecase "Purge" "The site owner purges a changed asset" {
  owner  -> purge : POST /purge_cache json {"files": ["https://example.com/assets/hero.jpg"]}
  purge  -> upper : PURGE /assets/hero.jpg
  upper --> purge : purged
  purge  -> edge  : x300 PURGE /assets/hero.jpg
  edge  --> purge : purged
  purge --> owner : 200 {"success": true}
}
`,"../practice/problems/chat/given.proschi":`title "Chat" "One-to-one messages delivered in real time, or by push notification"

sender    "Sender"        [Actor]
recipient "Recipient"     [Actor]
push      "Push Provider" [Third Party API] "APNs and FCM"

capacity {
  push 10k rps
}

traffic {
  "Send message" 10k rps mix "Online" 70%, "Offline" 30%
  "Load history" 2k rps
}

requirements {
  p99 "Send message" < 100ms
  p99 "Load history" < 200ms
  availability "Send message" >= 99.95%
  durable "Send message"
  survive any node failure
  cost <= 4000 usd/month
}

test "Messages are stored before the ack, and history reads them back" {
  "Send message" writes any database before responding
  "Load history" calls any database
}

test "Presence decides how a message is delivered" {
  "Send message" uses GET on any cache before recipient
  "Send message" uses GET on any cache before push
}

test "Delivery happens after the ack" {
  "Send message" never waits for push or recipient
  "Send message" calls recipient after any database
}

test "Online recipients get the message over their connection" {
  "Send message" scenario "Online" calls any queue before recipient
  "Send message" scenario "Online" never calls push
}

test "Offline recipients get a push notification" {
  "Send message" scenario "Offline" calls push
  "Send message" scenario "Offline" never calls recipient
}
`,"../practice/problems/chat/solution.proschi":`import "problem.proschi"

lb       "Load Balancer" [AWS Load Balancer] x2 @chat
ws       "Chat Gateway"  [WebSocket]         x13 @chat "Holds the WebSockets; stores and routes messages"
messages "Messages"      [Cassandra]         x2 @chat "Every message, partitioned by conversation"
presence "Presence"      [Redis]             x2 @chat "Which gateway each online user is connected to"
broker   "Message Bus"   [NATS]              x2 @chat "One subject per gateway server"
history  "History API"   [REST API]          x3 @chat "Pages through a conversation"

sender  -> lb
lb      -> ws        : WebSocket
lb      -> history   : HTTPS
ws      -> messages  : write
ws      -> presence  : lookup
ws      -> broker    : publish / subscribe
ws      -> recipient : WebSocket
ws      -> push      : notify
history -> messages  : read

entity Message in messages "One message in a conversation" {
  conversationId string key
  sentAt         time   key
  id             string unique
  senderId       string
  text           string
}

entity Presence in presence "Where a user is connected; expires 60 s after the last heartbeat" {
  userId  string key
  gateway string
}

decision "Store before the ack" {
  because "The ack promises the message is safe; once it is in Cassandra, delivery can be retried from there"
  rejected "Ack on receipt, store asynchronously" "A gateway crash would lose messages the sender already saw as sent"
}
decision "Cassandra for messages" {
  because "Append-heavy writes at 10k rps, and history is one partition per conversation read newest first"
  rejected "PostgreSQL" "A single primary and a growing table of billions of rows"
}
decision "Route between gateways with pub/sub" because "Each gateway subscribes to its own subject; presence says which subject reaches the recipient"
decision "Deliver after the ack" because "Delivery and push notifications (200 ms) never hold up the sender"

usecase "Send message" "Send a message to another user" {
  sender    -> lb       : MESSAGE SEND {"to": "bob", "text": "On my way"}
  lb        -> ws       : SEND
  ws        -> messages : INSERT Message m_77
  messages --> ws       : ok
  ws       --> lb       : ACK {"id": "m_77"}
  lb       --> sender   : ACK {"id": "m_77"}
  ws        -> presence : GET presence:bob

  alt "Online" when "the recipient has a WebSocket open" {
    presence --> ws        : gateway ws-7
    ws       ->> broker    : PUBLISH gateway.ws-7 m_77
    broker   ->> ws        : m_77 (on gateway ws-7)
    ws       ->> recipient : MESSAGE m_77
  } alt "Offline" when "the recipient has no connection" {
    presence --> ws   : nil
    ws       ->> push : notify bob "New message"
  }
}

usecase "Load history" "Show the last messages of a conversation" {
  sender    -> lb       : GET /conversations/c_12/messages?limit=50
  lb        -> history  : GET /conversations/c_12/messages?limit=50
  history   -> messages : SELECT Message WHERE conversationId = c_12 LIMIT 50
  messages --> history  : 50 messages
  history  --> lb       : 200 {"messages": [...]}
  lb       --> sender   : 200 {"messages": [...]}
}
`,"../practice/problems/collaborative-docs/given.proschi":`title "Collaborative Docs" "Many people editing one document at once, every keystroke merged, stored and shown to the others"

# The session servers' WebSocket messages: an edit is stored, a cursor position is not.
type SessionServer extends WebSocket {
  op write OP
  op read  CURSOR
}

editor        "Editor"        [Browser] "The person typing; the browser keeps a WebSocket open while the document is open"
collaborators "Collaborators" [Browser] "Everyone else who has the same document open"

traffic {
  "Edit"          4k rps
  "Move cursor"   8k rps
  "Open document" 500 rps
  "Save snapshot" 40 rps
}

requirements {
  p99 "Edit" < 100ms
  p99 "Move cursor" < 60ms
  p99 "Open document" < 400ms
  availability "Edit" >= 99.95%
  durable "Edit"
  survive any node failure
  cost <= 6500 usd/month
}

test "An edit is in the operation log before it is acknowledged" {
  "Edit" starts at editor
  "Edit" writes any database before responding
}

test "Collaborators get an edit after it is stored, through pub/sub" {
  "Edit" never waits for collaborators
  "Edit" calls collaborators after any database
  "Edit" uses PUBLISH on any queue before collaborators
}

test "Cursor moves are broadcast, never stored" {
  "Move cursor" calls collaborators
  "Move cursor" never waits for collaborators
  "Move cursor" never calls any database or any storage
}

test "Opening a document starts from a snapshot" {
  "Open document" uses GET on any storage before any database
  "Save snapshot" uses PUT on any storage after any database
}
`,"../practice/problems/collaborative-docs/solution.proschi":`import "problem.proschi"

lb        "Load Balancer"   [AWS Load Balancer] x2 @docs
gateways  "Session Servers" [SessionServer]     x26 @docs "Hold the editors' WebSockets and subscribe to the documents they have open"
collab    "Collab Service"  [Go]                x4 @docs "Owns each open document's revision: transforms concurrent operations and appends them in order"
oplog     "Operation Log"   [Cassandra]         x3 @docs "Every operation of every document, partitioned by document id, ordered by revision"
bus       "Document Bus"    [NATS]              x2 @docs "One subject per open document; carries operations and cursors to the session servers"
docsApi   "Docs API"        [REST API]          x2 @docs "Loads a document: the latest snapshot plus the operations after it"
snapshots "Snapshots"       [AWS S3]            x2 @docs "The full document every few hundred operations"
compactor "Snapshotter"     [Go]                x2 @docs "Folds the operations since the last snapshot into a new one"

editor    -> lb            : WebSocket and HTTPS
lb        -> gateways      : WebSocket
lb        -> docsApi       : HTTPS
gateways  -> collab        : operations, routed by document id
collab    -> oplog         : append
collab    -> bus           : publish
gateways  -> bus           : publish / subscribe
gateways  -> collaborators : WebSocket
docsApi   -> snapshots     : read
docsApi   -> oplog         : read
compactor -> oplog         : read
compactor -> snapshots     : write

entity Operation in oplog "One operation, in the order the collab service accepted it" {
  docId    string key
  revision int    key
  authorId string
  op       json
}

entity Snapshot in snapshots "The whole document at one revision" {
  docId    string key
  revision int    key
  content  bytes
}

decision "One owner per open document" {
  because "Every operation of a document goes to the same collab instance (routed by document id), which transforms it against the operations accepted since its base revision and gives it the next revision number; one sequencer per document means no locks"
  rejected "Any server applies any operation" "Two servers would accept conflicting operations at the same revision and need a distributed lock or a consensus round per keystroke"
}
decision "Operational transformation on the server" {
  because "Clients send operations against the revision they last saw; the server transforms them into the order it chose, so every client converges"
  rejected "A CRDT merged on every client" "Also converges, with no central order, but every character carries an id and tombstones; worth it for offline editing and peer-to-peer, not needed with a server in the middle"
}
decision "Append to the operation log before the ack" {
  because "The ack tells the editor the change is saved; a crash after it must not lose the operation"
  rejected "Ack, then write in the background" "A crash in between loses edits the user saw as saved, and collaborators may already have applied them"
}
decision "Broadcast after the ack, through a bus" because "Collaborators are connected to other session servers; the editor never waits for their deliveries"
decision "Cursors are not operations" because "Cursor moves are twice as frequent as edits and worthless a second later; they go over the bus and are never stored"
decision "Snapshots every few hundred operations" because "Opening a document reads one snapshot and the short tail of operations after it, never the whole history"

usecase "Edit" "An editor types; the change is ordered, stored, acknowledged and shown to the others" {
  editor    -> lb            : MESSAGE OP insert "a" at 120, base revision 41
  lb        -> gateways      : OP insert "a" at 120, base revision 41
  gateways  -> collab        : APPLY op to doc 42, base revision 41
  collab    -> oplog         : INSERT Operation doc 42 revision 43 (transformed)
  oplog    --> collab        : ok
  collab   --> gateways      : ACK revision 43
  gateways --> lb            : ACK revision 43
  lb       --> editor        : ACK revision 43
  collab   ->> bus           : PUBLISH doc.42 revision 43
  bus      ->> gateways      : x2 OP doc.42 revision 43
  gateways ->> collaborators : x2 OP revision 43
}

usecase "Move cursor" "An editor moves the cursor or selects text; the others see it" {
  editor    -> lb            : MESSAGE CURSOR doc 42 at 120
  lb        -> gateways      : CURSOR doc 42 at 120
  gateways ->> bus           : PUBLISH doc.42.presence cursor 120
  gateways --> lb            : ok
  lb       --> editor        : ok
  bus      ->> gateways      : x2 CURSOR doc.42.presence at 120
  gateways ->> collaborators : x2 CURSOR alice at 120
}

usecase "Open document" "Someone opens a document and gets its current text" {
  editor     -> lb        : GET /docs/42
  lb         -> docsApi   : GET /docs/42
  docsApi    -> snapshots : ~50KB GET snapshots/42 latest
  snapshots --> docsApi   : revision 4000
  docsApi    -> oplog     : SELECT Operation doc 42 after revision 4000
  oplog     --> docsApi   : 43 operations
  docsApi   --> lb        : 200 document at revision 4043
  lb        --> editor    : 200 document at revision 4043
}

usecase "Save snapshot" "Every few hundred operations, a new snapshot replaces the old one" {
  compactor  -> oplog     : SELECT Operation doc 42 after revision 4000
  oplog     --> compactor : 300 operations
  compactor  -> snapshots : ~50KB PUT snapshots/42 revision 4300
  snapshots --> compactor : ok
}
`,"../practice/problems/config-push/given.proschi":`title "Config Distribution" "Writes each configuration change once, fans it out through a replication tree, and reads it locally on every edge server"

visitor  "Visitor"            [Actor]           "Anyone on the Internet sending a request to a site behind the CDN"
customer "Customer"           [Actor]           "A customer changing their settings in the dashboard or the API"
edge     "Edge Servers"       [Service]         x200 @edge "The servers that answer visitors; one replica stands for one data center's servers"
local    "Local Config Store" [Key-Value Store] x200 @edge "The LMDB file on each edge server's own disk; one replica stands for one data center's copies"

capacity {
  edge  10k rps latency 2ms cost 0 usd/month
  local reads 50k rps writes 5k rps latency 0.1ms cost 0 usd/month
}

traffic {
  "Serve request" 1m rps
  "Change config" 1k rps
}

requirements {
  p99 "Serve request" < 20ms
  p99 "Change config" < 100ms
  availability >= 99.99%
  durable "Change config"
  survive any node failure
  survive failure of root
  cost <= 5000 usd/month
}

test "Edge requests read the local copy" {
  "Serve request" starts at visitor
  "Serve request" every scenario uses GET on local
  "Serve request" never calls root
  "Serve request" never calls mains
}

test "A change is written once, then copied in the background" {
  "Change config" starts at customer
  "Change config" uses PUT on root before responding
  "Change config" never waits for mains or local
}

test "Changes reach the edge through the main nodes" {
  root calls mains
  mains calls local
  no path from root to local
  "Change config" uses PUT on mains
  "Change config" uses PUT on local
}
`,"../practice/problems/config-push/solution.proschi":`import "problem.proschi"

api   "Config API" [REST API]        x2 @core "Takes configuration changes from the dashboard and the API"
root  "Root"       [Key-Value Store] x2 @core "The top of the tree, where every write lands: a primary and a secondary"
mains "Main Nodes" [Key-Value Store] x6 @core "Copy the log from the root and feed the edge data centers, so the root sends each change only a few times"

customer -> api   : HTTPS
api      -> root  : writes
root     -> mains : replication log
mains    -> local : replication log
visitor  -> edge  : HTTPS
edge     -> local : LMDB read

entity Setting in root "One key-value pair of a customer's configuration, copied to every edge" {
  key   string key
  value string
  seq   int    index
}

decision "Read configuration from a local copy" {
  because "A million requests a second each read configuration three times: only a store on the edge server's own disk answers 3M reads in microseconds and keeps answering when the core is unreachable"
  rejected "Read the central store on every request" "3M reads a second from 200 data centers would need over a hundred central replicas, and every request would wait on a link to the core and fail with it"
}
decision "A tree of main nodes between the root and the edge" {
  because "The root sends each change to six main nodes, about 12 MB/s; the main nodes send the 400 MB/s that reaches 200 data centers"
  rejected "The root sends to every data center" "200 copies of every 2 KB change is 400 MB/s, twice what two root nodes carry"
}
decision "Six main nodes" {
  because "About 412 MB/s of replication traffic at 100 MB/s per node: six run at 69% and five carry it with one down"
  rejected "Five main nodes" "Losing one leaves four at over 100%"
}
decision "Answer once the root has the change" {
  because "The write is durable on the root; copying to 200 data centers takes longer and must not hold the customer's request"
  rejected "Wait until every edge has applied it" "The slowest of 200 data centers would decide every write's latency, and one unreachable data center would block it"
}
decision "Root with a primary and a secondary" because "Every write goes through the root: alone, losing it stops every configuration change"

usecase "Serve request" "An edge server answers a visitor, reading the site's settings from its own disk" {
  visitor -> edge    : GET /
  edge    -> local   : x3 GET settings
  local  --> edge    : values
  edge   --> visitor : 200
}

usecase "Change config" "A customer changes a setting; the change reaches every data center in the background" {
  customer -> api      : PUT /zones/{id}/settings
  api      -> root     : PUT key
  root    --> api      : seq 1024
  api     --> customer : 200
  root    ->> mains    : ~2KB x6 PUT log entry 1024
  mains   ->> local    : ~2KB x200 PUT log entry 1024
}
`,"../practice/problems/discord-messages/given.proschi":`title "Discord Messages" "Serves trillions of messages from ScyllaDB without letting one busy channel melt its partition"

api      "Discord API"            [Actor]    "The API monolith; every message read and write starts here"
messages "Messages Cluster"       [ScyllaDB] x3 @data "Every message, partitioned by (channel_id, bucket): 24 shards of 3 replicas, 72 nodes"
hot      "Busy Channel Partition" [ScyllaDB] x3 @data "The 3 replicas of the cluster that own the busy channel's current bucket"

capacity {
  messages shards 24
  hot      10k rps cost 0 usd/month
}

traffic {
  "Send message"      5k rps
  "Read messages"     15k rps
  "Read busy channel" 40k rps mix "Joined in-flight read" 99%, "First read" 1%
}

requirements {
  p99 "Send message" < 60ms
  p99 "Read messages" < 60ms
  p99 "Read busy channel" < 60ms
  availability >= 99.99%
  durable "Send message"
  survive any node failure
  cost <= 42000 usd/month
}

test "Every query goes through the data services" {
  "Send message" starts at api
  "Read messages" starts at api
  "Read busy channel" starts at api
  "Send message" calls data before messages
  "Read messages" calls data before messages
  "Read busy channel" calls data before hot
  no path from api to any database
}

test "Concurrent reads of one channel share one query" {
  "Read busy channel" scenario "Joined in-flight read" never calls any database
  "Read busy channel" scenario "First read" uses SELECT on hot
  "Read busy channel" never calls messages
}

test "No message cache to keep in sync" {
  "Send message" never calls any cache
  "Read messages" never calls any cache
  "Read busy channel" never calls any cache
}

test "A message is stored before the sender hears back" {
  "Send message" uses INSERT on messages before responding
}
`,"../practice/problems/discord-messages/solution.proschi":`import "problem.proschi"

data "Data Services" [Rust] x48 @data "One gRPC endpoint per query; coalesce concurrent reads of the same rows"

api  -> data     : gRPC, routed by consistent hash of channel_id
data -> messages : CQL
data -> hot      : CQL

entity Message in messages "One message; a partition holds one channel's messages for a 10-day bucket" {
  channel_id int key
  bucket     int key
  message_id int key
  author_id  int
  content    string
}

decision "Data services between the API and the database" {
  because "A thin Rust service per query owns the connection to ScyllaDB, so concurrency limits and coalescing live in one place instead of in every API process"
  rejected "The API queries ScyllaDB itself" "Thousands of API processes each send their own copy of the same read to the same three replicas"
}
decision "Coalesce concurrent reads of the same channel" {
  because "When a big server pings everyone, tens of thousands of clients fetch the same latest messages within milliseconds; the first request starts the query and the rest subscribe to its result, so the partition sees one read instead of thousands"
  rejected "Add replicas or shards" "A partition lives on its replication factor's nodes: neither more replicas of the cluster nor more shards spread one channel's bucket"
  rejected "A message cache in front of ScyllaDB" "Messages are edited, deleted and reacted to; every write would have to invalidate it, and a stale cache shows deleted messages"
}
decision "Route by consistent hash of channel_id" because "Requests for one channel reach the same data service instance, so they find each other's in-flight query"
decision "Partition by channel and a 10-day bucket" because "A channel's recent messages are read together from one partition, and a bucket keeps the largest channel's partitions near 100 MB"

usecase "Send message" "A user posts a message to a channel" {
  api       -> data     : SendMessage(channel 1046, "gg")
  data      -> messages : x3 INSERT INTO messages (channel_id, bucket, message_id) at QUORUM
  messages --> data     : ok
  data     --> api      : message 1129
}

usecase "Read messages" "A user opens an ordinary channel and loads its latest messages" {
  api       -> data     : GetMessages(channel 2210, limit 50)
  data      -> messages : x2 SELECT FROM messages WHERE channel_id = 2210 AND bucket = 1912 LIMIT 50 at QUORUM
  messages --> data     : 50 rows
  data     --> api      : 50 messages
}

usecase "Read busy channel" "Everyone in a huge server opens the channel that was just pinged" {
  api -> data : GetMessages(channel 1046, limit 50)

  alt "Joined in-flight read" when "a query for this channel is already running on this instance" {
    data --> api : 50 messages, from the shared query
  } alt "First read" when "no query for this channel is in flight" {
    data  -> hot  : x2 SELECT FROM messages WHERE channel_id = 1046 AND bucket = 1912 LIMIT 50 at QUORUM
    hot  --> data : 50 rows
    data --> api  : 50 messages, also to every request that joined
  }
}
`,"../practice/problems/distributed-cron/given.proschi":`title "Distributed Cron" "Runs every cron script on time with no single box to lose"

clock   "Clock"         [Actor]   "The minute tick: every script whose cron string matches the current minute is due"
backend "Slack Systems" [Service] x4 "The databases and APIs the scripts work on; already exist"

capacity {
  workers 10 rps
  backend 100k rps cost 0 usd/month
}

traffic {
  "Fire"       200 rps mix "Enqueued" 99%, "Already running" 1%
  "Run script" 200 rps
}

requirements {
  p99 "Fire" < 100ms
  p99 "Run script" < 110ms
  availability "Fire" >= 99.9%
  survive any node failure
  cost <= 5500 usd/month
}

test "The scheduler only enqueues" {
  "Fire" starts at clock
  "Fire" calls scheduler before any queue
  "Fire" scenario "Enqueued" writes any queue before responding
  "Fire" never calls backend
  "Fire" never calls workers
  no path from scheduler to backend
}

test "Scripts run on the worker pool" {
  "Run script" starts at any queue
  "Run script" calls workers
  in "Run script" workers calls backend
}

test "Every run is recorded before it is enqueued" {
  "Fire" uses INSERT on any database before any queue
  "Fire" scenario "Enqueued" writes any database before responding
  "Fire" scenario "Already running" never calls any queue
  "Fire" never calls any cache
  "Run script" uses UPDATE on any database before backend
  "Run script" uses UPDATE on any database after backend
}

test "A standby scheduler is ready to take over" {
  scheduler has replicas >= 2
}
`,"../practice/problems/distributed-cron/solution.proschi":`import "problem.proschi"

scheduler "Scheduled Job Conductor" [Go]    x2 @cron "Parses the cron strings; the elected leader enqueues due runs, the other pod stands by"
jobs      "Job Queue"               [Kafka] x3 @jobs "Durable queue of script runs, one topic for cron scripts"
workers   "Job Workers"             [Go]    x30 @jobs "Run one script per job"
runs      "Script Runs"             [MySQL] x2 @cron "Vitess table: one row per run, enqueued, in progress or done"

clock     -> scheduler : minute tick
scheduler -> runs      : SQL
scheduler -> jobs      : produce
jobs      -> workers   : consume
workers   -> runs      : SQL
workers   -> backend   : the script's work

entity Run in runs "One execution of one cron script" {
  runId      int key
  script     string
  state      string
  enqueuedAt time
  startedAt  time
  finishedAt time
  error      string
}

decision "The scheduler only enqueues" {
  because "Running scripts takes CPU and memory for minutes to an hour; the scheduler hands each run to the job queue and stays small, so the leader is never too busy to fire the next minute"
  rejected "One big cron box that schedules and runs everything" "Every script stops when that box is lost, and it must keep growing with the scripts"
}
decision "Leader election with a standby" {
  because "Two pods run; Kubernetes leader election lets one fire, and the standby takes over within seconds if the leader dies"
  rejected "Several schedulers firing in parallel" "Each due script would be enqueued once per scheduler unless they coordinate"
}
decision "Record every run before enqueueing it" {
  because "A row per run, indexed by script name, lets the scheduler skip a script whose previous run is still enqueued or in progress, and gives engineers a page with every run's state and errors"
  rejected "A lock file on the machine" "A flock only works when every run is on one machine"
}
decision "Reuse the job queue and its workers" because "The job queue already runs billions of jobs a day; one job per script run means nothing new to operate"

usecase "Fire" "The leader finds a due script and hands its run to the job queue" {
  clock     -> scheduler : tick 09:00, nightly-report is due
  scheduler -> runs      : SELECT active runs WHERE script = 'nightly-report'

  alt "Enqueued" when "no run of the script is enqueued or in progress" {
    runs      --> scheduler : none
    scheduler  -> runs      : INSERT run state = enqueued
    runs      --> scheduler : run 5521
    scheduler  -> jobs      : ENQUEUE run 5521
    jobs      --> scheduler : ack
    scheduler --> clock     : enqueued
  } alt "Already running" when "the previous run has not finished yet" {
    runs      --> scheduler : run 5490 in progress
    scheduler --> clock     : skipped
  }
}

usecase "Run script" "A worker takes a run from the queue and executes the script" {
  jobs     -> workers : run 5521 nightly-report
  workers  -> runs    : UPDATE run 5521 SET state = in_progress
  runs    --> workers : ok
  workers  -> backend : run nightly-report
  backend --> workers : done
  workers  -> runs    : UPDATE run 5521 SET state = done
  runs    --> workers : ok
  workers --> jobs    : ack
}
`,"../practice/problems/distributed-kv/given.proschi":`title "Distributed Key-Value Store" "A Dynamo-style store: partitioned by consistent hashing, three replicas, quorum reads and writes"

apps  "Application Servers" [Actor]          "The services that store sessions, carts and profiles in the store"
nodes "Storage Nodes"       [NoSQL Database] x3 @storage "Commodity servers with local SSDs; every key lives on three of them"

traffic {
  "Put" 10k rps mix "All replicas up" 99.8%, "Replica down" 0.2%
  "Get" 30k rps mix "Replicas agree" 98%, "Stale replica" 2%
}

requirements {
  p99 "Put" < 60ms
  p99 "Get" < 60ms
  availability >= 99.99%
  durable "Put"
  survive any node failure
  cost <= 9500 usd/month
}

test "Clients reach the storage nodes through the coordinators" {
  "Put" starts at apps
  "Get" starts at apps
  no path from apps to nodes
}

test "A write survives a replica that is down" {
  "Put" has scenario "Replica down"
  "Put" handles failure of nodes
  "Put" scenario "Replica down" responds 2xx
}

test "A read repairs a stale replica" {
  "Get" has scenario "Stale replica"
  "Get" scenario "Stale replica" uses PUT on nodes before responding
}

test "Reads come from the replicas, not a cache" {
  "Get" never calls any cache
}
`,"../practice/problems/distributed-kv/solution.proschi":`import "problem.proschi"

coord "Coordinators" [Go] x30 @storage "Hash each key onto the ring and talk to its three replicas"

capacity {
  nodes shards 4
}

apps  -> coord : key-value API
coord -> nodes : replica reads and writes

entity Item in nodes "One value; each key lives on the three nodes that follow its hash on the ring" {
  key         string key
  value       bytes
  vectorClock json
  writtenAt   time
}

decision "Consistent hashing with virtual nodes" {
  because "Each key belongs to the next nodes clockwise from its hash; adding a node takes over small slices from all the others instead of reshuffling every key, and many virtual nodes per machine spread the load evenly"
  rejected "hash(key) mod number of nodes" "Adding a twelfth node would move almost every key to another node"
}
decision "Three replicas, W = 2 and R = 2" {
  because "R + W > N, so every read quorum overlaps the last write quorum; and a write or read still succeeds with one of the three replicas down"
  rejected "W = 3" "One replica down or slow fails or stalls every write to its keys"
  rejected "R = 3" "Reads are three quarters of the traffic: a third more read load means more shards, over the budget"
  rejected "R = 1 and W = 1" "Faster and cheaper, but a read can miss the latest acknowledged write"
}
decision "Four shards of three nodes" {
  because "30k reads and 10k writes a second fan out to 60k replica reads and 30k replica writes, 38% of twelve nodes; a replica group that loses a node stays near 56% and inside the latency limits"
  rejected "Three shards" "50% busy is fine until one node of a group fails; the two left run at 75% and Put misses its p99"
}
decision "Sloppy quorum with hinted handoff" because "When a replica is down, the write is acknowledged by the other two and a copy goes to the next healthy node with a hint; it is handed back when the replica returns"
decision "Repair on read" because "A quorum read that finds an older version writes the newer one back before answering, so a stale replica is fixed as soon as anyone reads the key; anti-entropy with Merkle trees catches the keys nobody reads"
decision "Vector clocks, not timestamps" because "Concurrent writes from two clients are both kept and returned to the reader to merge, instead of one being silently dropped by a clock that runs fast"

usecase "Put" "Store a value under a key" {
  apps -> coord : PUT /kv/cart:7 json {"items": 3}

  alt "All replicas up" when "the key's three replicas answer" {
    coord  -> nodes : x3 PUT cart:7 with vector clock
    nodes --> coord : two acks (W = 2)
    coord --> apps  : 204
  } alt "Replica down" when "one of the key's three replicas is down" {
    coord  -> nodes : x2 PUT cart:7 with vector clock
    nodes --> coord : two acks (W = 2)
    coord --> apps  : 204
    coord  -x nodes : PUT cart:7 to the third replica
    coord  -> nodes : PUT cart:7 with a hint for the third replica, on the next node of the ring
  }
}

usecase "Get" "Read the value under a key" {
  apps -> coord : GET /kv/cart:7

  alt "Replicas agree" when "both replicas return the same version" {
    coord  -> nodes : x2 GET cart:7
    nodes --> coord : the same version twice (R = 2)
    coord --> apps  : 200 {"items": 3}
  } alt "Stale replica" when "one replica returns an older version" {
    coord  -> nodes : x2 GET cart:7
    nodes --> coord : two versions, one older
    coord  -> nodes : PUT cart:7 newer version to the stale replica
    nodes --> coord : ok
    coord --> apps  : 200 {"items": 3}
  }
}
`,"../practice/problems/file-storage/given.proschi":`title "File Storage" "Stores users' files and serves them back, like a small Dropbox"

user  "User"           [Actor]
blobs "Object Storage" [AWS S3] x2 @storage "The bucket that holds every file's bytes"

traffic {
  "Download"     500 rps mix "CDN hit" 90%, "CDN miss" 10%
  "List files"   2k rps
  "Start upload" 200 rps
  "Upload"       200 rps
}

requirements {
  p99 "List files" < 200ms
  p99 "Start upload" < 200ms
  p99 "Upload" < 220ms
  p99 "Download" < 200ms
  availability >= 99.9%
  durable "Start upload"
  durable "Upload"
  survive any node failure
  cost <= 45000 usd/month
}

test "File bytes never pass through your servers" {
  in "Upload" user calls blobs
  "Upload" uses PUT on blobs
  in "Upload" any service or any function never calls blobs
  in "Download" any service or any function never calls blobs
  "Upload" never calls any edge
}

test "The API hands out pre-signed URLs for pending files" {
  "Start upload" writes any database before responding
  "Start upload" responds 201
  "Start upload" never calls blobs
}

test "Uploads are finished without the client" {
  "Upload" starts at user
  in "Upload" user never calls any edge or any service or any function
  "Upload" calls any database after blobs
}

test "Downloads are served by the CDN" {
  "Download" has scenario "CDN hit"
  "Download" has scenario "CDN miss"
  in "Download" user calls any cdn
  in "Download" user never calls blobs
  "Download" scenario "CDN hit" never calls blobs
  "Download" calls any cdn before blobs
}

test "Metadata stays behind the API" {
  no path from user to any database
}
`,"../practice/problems/file-storage/solution.proschi":`import "problem.proschi"

lb       "Load Balancer"   [AWS Load Balancer] x2
api      "Files API"       [REST API]          x3 @files "Lists folders, records uploads and signs URLs"
meta     "Metadata DB"     [PostgreSQL]        x2 @files "Folders, files and their upload state"
cdn      "CDN"             [AWS CloudFront]    x2 @files "Caches file bytes at the edge; fetches misses from the bucket"
events   "Upload Events"   [AWS SQS]           x2 @files "ObjectCreated notifications from the bucket"
finisher "Upload Finisher" [AWS Lambda]        x2 @files "Marks a file ready once its object is stored"

user     -> lb
user     -> blobs    : PUT pre-signed
user     -> cdn      : GET signed
lb       -> api      : HTTPS
api      -> meta     : SQL
cdn      -> blobs    : origin fetch
blobs    -> events   : ObjectCreated
events   -> finisher : trigger
finisher -> meta     : SQL

entity File in meta "One file in a user's folder" {
  id        uuid   key
  ownerId   uuid   index
  folder    string index
  name      string
  size      int
  objectKey string unique
  status    string
  createdAt time
}

decision "Pre-signed URLs instead of proxying bytes" {
  because "A 2 GB upload through the API would hold a server for minutes; the bucket takes the bytes directly and the API only signs a URL, which needs no call"
  rejected "Upload through the API" "Every byte crosses the load balancer and the API on its way to the bucket: more hops, more transfer time, and API replicas that scale with bandwidth"
}
decision "Bucket events mark uploads ready" {
  because "The client may go offline right after its PUT; the bucket's ObjectCreated event reaches the finisher through a durable queue either way"
  rejected "Client calls a Complete endpoint" "A client that disappears leaves the file pending forever"
}
decision "Downloads through a CDN" {
  because "About 1.3 PB a month is downloaded: at $0.02/GB from the CDN instead of $0.09/GB from the bucket, the edge saves over $75k a month, and 90% of downloads never reach the bucket"
  rejected "Signed bucket URLs for downloads" "Every byte leaves the bucket at $0.09/GB: about $117k a month in egress alone"
}

usecase "List files" "Show the files in a folder with signed download links" {
  user  -> lb   : GET /folders/{id}/files
  lb    -> api  : GET /folders/{id}/files
  api   -> meta : SELECT files WHERE folder = ?
  meta --> api  : rows
  api  --> lb   : 200 {"files": [{"name": "report.pdf", "url": "https://cdn.example.com/f/9a1?sig=…"}]}
  lb   --> user : 200 {"files": [{"name": "report.pdf", "url": "https://cdn.example.com/f/9a1?sig=…"}]}
}

usecase "Start upload" "Record a pending file and hand out a pre-signed PUT URL" {
  user  -> lb   : POST /files json {"folder": "docs", "name": "report.pdf", "size": 1048576}
  lb    -> api  : POST /files
  api   -> meta : INSERT File status=pending
  meta --> api  : ok
  api  --> lb   : 201 {"id": "9a1", "uploadUrl": "https://blobs.example.com/9a1?sig=…"}
  lb   --> user : 201 {"id": "9a1", "uploadUrl": "https://blobs.example.com/9a1?sig=…"}
}

usecase "Upload" "Put the bytes straight into the bucket" {
  user     -> blobs    : ~1MB PUT /9a1?sig=…
  blobs   --> user     : 200
  blobs   ->> events   : SEND ObjectCreated 9a1
  events  ->> finisher : ObjectCreated 9a1
  finisher -> meta     : UPDATE File status=ready
  meta    --> finisher : ok
}

usecase "Download" "Fetch a file through its signed link" {
  user -> cdn : ~1MB GET /f/9a1?sig=…

  alt "CDN hit" when "the file was fetched recently" {
    cdn --> user : 200 bytes
  } alt "CDN miss" when "the edge does not have the file" {
    cdn    -> blobs : ~1MB GetObject 9a1
    blobs --> cdn   : 200 bytes
    cdn   --> user  : 200 bytes
  }
}
`,"../practice/problems/flash-sale/given.proschi":`title "Flash Sale" "Sells a limited product drop to a crowd far bigger than checkout can serve"

buyer "Buyer"      [Actor]
pod   "Shop's Pod" [MySQL] x2 @core "The shop's MySQL shard, a primary and a replica: products, inventory and orders"

capacity {
  pod writes 2k rps
}

traffic {
  "View product" 80k rps mix "Page cache hit" 95%, "Page cache miss" 5%
  "Checkout"     10k rps mix "Queued" 95%, "Order placed" 3.5%, "Sold out" 1.5%
}

requirements {
  p99 "View product" < 50ms
  p99 "Checkout" scenario "Order placed" < 150ms
  availability "View product" >= 99.99%
  availability "Checkout" >= 99.95%
  durable "Checkout"
  survive any node failure
  cost <= 2000 usd/month
}

test "Product pages are served from the edge cache" {
  "View product" starts at buyer
  "View product" scenario "Page cache hit" never calls any service or any database
  "View product" calls any edge before any service
}

test "The throttle keeps the crowd out of checkout" {
  "Checkout" has scenario "Queued"
  "Checkout" scenario "Queued" never calls any service or any database
  "Checkout" scenario "Queued" responds 429
}

test "The pod's database decides the stock and records the order" {
  "Checkout" never calls any eventual store
  "Checkout" scenario "Order placed" uses UPDATE on pod before responding
  "Checkout" scenario "Order placed" uses INSERT on pod before responding
  "Checkout" scenario "Order placed" responds 201
  "Checkout" scenario "Sold out" uses UPDATE on pod
  "Checkout" scenario "Sold out" responds 409
}
`,"../practice/problems/flash-sale/solution.proschi":`import "problem.proschi"

edge "Edge (OpenResty)" [nginx]         x3 @edge "nginx with Lua: page cache, checkout throttle (a leaky bucket) and routing to the pod"
app  "Shopify Core"     [Ruby on Rails] x5 @core "Renders storefront pages on a miss and runs checkout"

buyer -> edge : HTTPS
edge  -> app  : HTTP
app   -> pod  : SQL

entity InventoryLevel in pod "How many units of a variant are left" {
  variantId int key
  available int
}
entity Order in pod "A placed order" {
  id        int key
  shopId    int index
  variantId int
  createdAt time
}

decision "Serve product pages from the edge cache" {
  because "Eighty thousand page views a second are the same few pages; the edge answers 95% of them from its cache and the app renders only the misses"
  rejected "Render every page in the app" "Forty times the app servers, and every view reads the database"
}
decision "Throttle checkout at the edge" {
  because "Checkout writes, and the pod's database takes about 2k writes a second; a leaky bucket in the load balancer admits what checkout can handle and sends everyone else a cached queue page that polls again"
  rejected "Let everyone into checkout" "Ten thousand checkouts a second are about 17k writes, eight times what the pod takes, for a product that sells out in minutes"
  rejected "A queue page rendered by the app" "Turning buyers away would still cost an app request each, twenty times the admitted rate"
}
decision "Decrement stock and write the order in the pod's database" {
  because "A conditional UPDATE (available > 0) cannot sell a unit twice, and in the same transaction as the order a crash cannot leave a sold unit without its order or the reverse"
  rejected "Stock counter in Redis" "Atomic too, but a second store: a reservation and its order can disagree after a failure"
}
decision "One shard for the shop" because "A shop lives on one pod; its rows cannot be spread over other pods for one sale, so the load has to be shaped before it reaches the database"

usecase "View product" "A buyer opens the product page" {
  buyer -> edge : GET /products/lip-kit

  alt "Page cache hit" when "the edge has the page" {
    edge --> buyer : 200 page
  } alt "Page cache miss" when "the page expired or was never cached" {
    edge  -> app   : GET /products/lip-kit
    app   -> pod   : SELECT product, variants
    pod  --> app   : rows
    app  --> edge  : 200 page
    edge --> buyer : 200 page
  }
}

usecase "Checkout" "A buyer checks out one unit" {
  buyer -> edge : POST /checkout {"variant": 42, "quantity": 1}

  alt "Queued" when "the bucket is full and the buyer has no pass" {
    edge --> buyer : 429 queue page, polls again in a few seconds
  } alt "Order placed" when "admitted, and a unit is left" {
    edge  -> app   : POST /checkout
    app   -> pod   : UPDATE inventory SET available = available - 1 WHERE variant = 42 AND available > 0
    pod  --> app   : 1 row
    app   -> pod   : INSERT order, COMMIT
    pod  --> app   : order 1001
    app  --> edge  : 201 {"order": 1001}
    edge --> buyer : 201 {"order": 1001}
  } alt "Sold out" when "admitted, but the last unit is gone" {
    edge  -> app   : POST /checkout
    app   -> pod   : UPDATE inventory SET available = available - 1 WHERE variant = 42 AND available > 0
    pod  --> app   : 0 rows
    app  --> edge  : 409 {"error": "sold out"}
    edge --> buyer : 409 {"error": "sold out"}
  }
}
`,"../practice/problems/github-repo-replication/given.proschi":`title "Replicated Git Storage" "Keeps every repository on three file servers; a push commits on a quorum, a fetch reads one up-to-date replica"

# Each file server takes part in the replicated update of a repository's refs.
type GitFileServer extends [NoSQL Database] {
  op write PREPARE, COMMIT, REPLICATE
}

dev    "Developer"     [Actor]
routes "Replica Table" [MySQL] x4 @git "Which file servers hold each repository, and each replica's checksum"

traffic {
  "Push"  1k rps mix "All replicas commit" 99.9%, "One replica down" 0.1%
  "Fetch" 20k rps
}

requirements {
  p99 "Push" < 100ms
  p99 "Fetch" < 75ms
  availability "Push" >= 99.99%
  availability "Fetch" >= 99.99%
  durable "Push"
  survive any node failure
  cost <= 6800 usd/month
}

test "Every repository lives on three file servers behind a proxy" {
  fs has replicas >= 3
  no path from dev to fs or routes
  "Push" starts at dev
  "Fetch" starts at dev
}

test "A push commits on a quorum of replicas" {
  "Push" uses PREPARE on fs before responding
  "Push" uses COMMIT on fs before responding
  "Push" writes routes before responding
  "Push" calls routes after fs
  "Push" handles failure of fs
  "Push" scenario "One replica down" responds 2xx
}

test "A fetch reads one replica that is up to date" {
  "Fetch" uses SELECT on routes before fs
  "Fetch" responds 2xx
}
`,"../practice/problems/github-repo-replication/solution.proschi":`import "problem.proschi"

proxy "Spokes Proxy"     [Go]            x16 @git "Routes every Git request; replicates pushes and picks the replica for each read"
fs    "Git File Servers" [GitFileServer] x3 @git "Bare Git repositories on local disk; each repository on three servers"

capacity {
  fs shards 2
}

dev   -> proxy  : git over SSH / HTTPS
proxy -> fs     : Git protocol
proxy -> routes : SQL

entity Replica in routes "One copy of a repository on one file server" {
  repoId   int    key
  host     string key
  checksum string
  state    string
}

decision "Replicate Git, not disks" {
  because "Three loosely coupled Git repositories kept in sync by the proxy: any file server can hold any repository, and every replica can serve reads"
  rejected "An active server with a DRBD standby" "The standby serves nothing, and losing the active server stops the repository until it fails over"
}
decision "Commit a push on a quorum of two" {
  because "The proxy sends the update to all three replicas and commits once two agree, so a push succeeds while one file server is down and is never on fewer than two servers"
  rejected "Acknowledge after one replica, copy the rest later" "A push acknowledged by one server is lost with that server"
}
decision "Read one up-to-date replica" {
  because "Most requests are fetches and clones; the checksums say which replicas are current, and any of them can answer, nearly tripling read capacity"
  rejected "Read every replica and compare" "Three times the read load for answers the checksums already give"
}
decision "Two sets of three file servers" because "Repositories are spread over sets of three servers; with two sets, a set that loses a server still keeps pushes under 100 ms"

usecase "Push" "A developer pushes commits to a repository" {
  dev -> proxy : git push origin main

  alt "All replicas commit" when "all three file servers are up" {
    proxy -> fs    : x3 PREPARE update refs/heads/main
    fs   --> proxy : 3 votes yes
    proxy -> fs    : x3 COMMIT refs/heads/main
    fs   --> proxy : committed
  } alt "One replica down" when "one of the three file servers is down" {
    proxy -x fs    : PREPARE update refs/heads/main on the server that is down
    proxy -> fs    : x2 PREPARE update refs/heads/main
    fs   --> proxy : 2 votes yes, a quorum
    proxy -> fs    : x2 COMMIT refs/heads/main
    fs   --> proxy : committed
  }
  proxy   -> routes : UPDATE replicas SET checksum
  routes --> proxy  : ok
  proxy  --> dev    : 200 ok refs/heads/main
}

usecase "Fetch" "A developer fetches or clones a repository" {
  dev     -> proxy  : git fetch origin
  proxy   -> routes : SELECT host FROM replicas WHERE checksum is current
  routes --> proxy  : 3 replicas in sync
  proxy   -> fs     : FETCH packfile from the nearest of them
  fs     --> proxy  : packfile
  proxy  --> dev    : 200 packfile
}
`,"../practice/problems/hello-proschi/given.proschi":`title "Hello, Proschi" "A greeting service: your first design in Proschi"

user "User" [Actor]

traffic {
  "Say hello" 200 rps
}

requirements {
  p99 "Say hello" < 100ms
  availability "Say hello" >= 99.9%
}

test "A service answers the user" {
  user calls any service
  "Say hello" starts at user
  "Say hello" calls any service with GET /hello
}

test "Say hello answers with 200" {
  "Say hello" responds 200
}

test "The greeting is read from a database" {
  "Say hello" calls any database
  "Say hello" calls any service before any database
}

test "Every component has a spare" {
  any service has replicas >= 2
  any database has replicas >= 2
}
`,"../practice/problems/hello-proschi/solution.proschi":`import "problem.proschi"

api "Greeting API" [REST API]   x2 "Answers GET /hello"
db  "Greetings DB" [PostgreSQL] x2 "Stores the greeting text"

user -> api : HTTPS
api  -> db  : SQL

decision "Two of everything" {
  because "One replica of the API or the database is a single point of failure, and the availability target is 99.9%"
  rejected "One replica each" "Each replica is down for a few hours a month, and both are on every request"
}

usecase "Say hello" "Greet the user with the stored greeting" {
  user -> api  : GET /hello
  api  -> db   : SELECT greeting
  db  --> api  : "Hello"
  api --> user : 200 {"message": "Hello, Ada"}
}
`,"../practice/problems/job-queue/given.proschi":`title "Durable Job Queue" "Takes 33k background jobs a second without losing one when Redis fills up"

web     "Web App"     [REST API] x4 @web "The PHP application; enqueues a job for anything too slow for a web request"
workers "Job Workers" [Worker]   x8 @jobs "Take jobs from Redis and run them; already exist"

traffic {
  "Enqueue" 33k rps
  "Relay"   33k rps mix "Relayed" 99.9%, "Redis full" 0.1%
  "Run job" 33k rps
}

requirements {
  p99 "Enqueue" < 50ms
  availability "Enqueue" >= 99.99%
  durable "Enqueue"
  survive any node failure
  cost <= 8000 usd/month
}

test "Enqueuing never touches Redis" {
  "Enqueue" starts at web
  "Enqueue" uses PRODUCE on any queue before responding
  "Enqueue" never calls any cache
  no path from web to any cache
}

test "The web app enqueues through a stateless gateway" {
  "Enqueue" calls any service before any queue
  no path from web to any queue
}

test "Only the relay moves jobs from Kafka to Redis" {
  "Relay" starts at any queue
  "Relay" scenario "Relayed" writes any cache before responding
  "Run job" starts at workers
  "Run job" calls any cache
  "Run job" never calls any queue
}

test "A full Redis leaves the job in Kafka" {
  "Relay" handles failure of any cache
}
`,"../practice/problems/job-queue/solution.proschi":`import "problem.proschi"

gate  "Kafkagate" [Go]    x24 @jobs "Stateless HTTP front for Kafka; keeps the broker connections"
kafka "Kafka"     [Kafka] x3 @jobs "Durable buffer: one topic per job type"
relay "JQRelay"   [Go]    x24 @jobs "Moves jobs from Kafka into Redis, at a rate Redis can take"
redis "Job Redis" [Redis] x2 @jobs "The queues the workers already read"

web     -> gate  : HTTP POST
gate    -> kafka : produce
kafka   -> relay : consume
relay   -> redis : RPUSH
workers -> redis : LPOP

entity Job in kafka "One background job" {
  jobId      string key
  type       string
  payload    json
  enqueuedAt time
}

decision "Put Kafka in front of Redis" {
  because "Kafka keeps jobs on disk, so when workers fall behind or Redis runs out of memory, jobs wait in Kafka instead of being refused or lost"
  rejected "Enqueue straight into Redis" "When Redis reaches its memory limit, enqueues fail and the web app loses work: the outage this design fixes"
  rejected "Replace Redis with Kafka for the workers" "Rewriting every worker at once; keeping Redis keeps the queue interface the workers already use"
}
decision "Enqueue through Kafkagate" {
  because "PHP processes cannot keep persistent broker connections; a small Go service holds them, follows leader changes, and gives the web app one HTTP call"
  rejected "A Kafka client in every PHP request" "A new broker connection per request, and broker topology in the web app"
}
decision "Wait only for the partition leader's ack" because "Lower enqueue latency; a job is lost only if a leader dies before replicating it"
decision "One relay per topic, held by a lock" because "A Consul lock per topic means one relay moves each topic; if it dies another takes over"

usecase "Enqueue" "The web app hands off a background job" {
  web    -> gate  : POST /enqueue json {"topic": "jobs.unfurl", "partition": 7, "job": {"url": "https://example.com"}}
  gate   -> kafka : PRODUCE jobs.unfurl
  kafka --> gate  : leader ack
  gate  --> web   : 200
}

usecase "Relay" "A relay moves the next job from Kafka into Redis" {
  kafka -> relay : Job jobs.unfurl offset 81231

  alt "Relayed" when "Redis has room" {
    relay  -> redis : RPUSH queue:unfurl job
    redis --> relay : ok
    relay --> kafka : commit offset
  } alt "Redis full" when "Redis is out of memory or down" {
    relay  -x redis : RPUSH queue:unfurl job
    relay --> kafka : keep offset, retry with backoff
  }
}

usecase "Run job" "A worker takes the next job from Redis" {
  workers -> redis   : LPOP queue:unfurl
  redis  --> workers : job
}
`,"../practice/problems/load-shedding/given.proschi":`title "Load Shedding" "Keeps playback up during a traffic spike by shedding the least important requests at the Zuul gateway"

device "Member Device" [Actor]    "Phones, TVs and browsers running the Netflix app"
api    "API Service"   [REST API] x8 @api "The shared backend behind the gateway; answers playback, progress markers and logs, and cannot scale out mid-spike"

traffic {
  "Start playback" 6k rps
  "Save progress"  4k rps  mix "Served" 50%, "Shed" 50%
  "Send logs"      10k rps mix "Served" 10%, "Shed" 90%
}

requirements {
  p99 "Start playback" < 100ms
  p99 "Save progress" < 150ms
  p99 "Send logs" < 150ms
  availability "Start playback" >= 99.99%
  survive any node failure
  cost <= 1600 usd/month
}

test "Every request goes through Zuul" {
  "Start playback" starts at device
  "Save progress" starts at device
  "Send logs" starts at device
  "Start playback" calls zuul before api
  "Save progress" every scenario calls zuul
  "Send logs" every scenario calls zuul
  no path from device to api
}

test "Shed requests never reach the API service" {
  "Save progress" has scenario "Shed"
  "Send logs" has scenario "Shed"
  "Save progress" scenario "Shed" never calls api
  "Send logs" scenario "Shed" never calls api
  "Save progress" scenario "Shed" responds 503
  "Send logs" scenario "Shed" responds 503
}

test "Playback is never shed" {
  "Start playback" every scenario calls api
}

test "Served requests are answered by the API service" {
  "Save progress" scenario "Served" calls api
  "Send logs" scenario "Served" calls api
}
`,"../practice/problems/load-shedding/solution.proschi":`import "problem.proschi"

zuul "Zuul" [API Gateway] x4 @edge "Scores every request's priority on the way in and sheds the lowest first when the API service is strained"

device -> zuul : HTTPS
zuul   -> api  : HTTP, priority score attached

decision "Score every request at the edge" {
  because "Zuul sees every request first, so it can rank them once, from the request's attributes, before any backend spends work on them"
  rejected "Let each backend decide" "A backend that rejects a request has already accepted the connection and parsed it; during a spike that work is the overload"
}
decision "Shed by priority, not at random" {
  because "Logs and background requests are a large share of the traffic and nobody notices them missing for a minute; playback errors are what members see"
  rejected "One concurrency limit for every request" "It drops a play request as readily as a log upload"
}
decision "Shed progressively" because "The more strained the backend, the higher the priority threshold: at this spike all but a tenth of the logs and half of the progress markers go, and playback is untouched"
decision "Tell devices how to retry" because "A shed request answers 503 with how many retries are allowed and after how long, fewer for low priority, so shedding does not turn into a retry storm"
decision "Size Zuul for the whole spike" {
  because "Zuul receives every request, shed ones included: 20k a second over 4 instances is 50%, 67% after losing one"
  rejected "Size Zuul for the traffic it forwards" "Rejecting is cheap but not free; a saturated gateway fails every class at once"
}

usecase "Start playback" "A member presses play: critical, never shed" {
  device -> zuul   : POST /playback/start (priority critical)
  zuul   -> api    : POST /playback/start
  api   --> zuul   : 200 {"manifest": "..."}
  zuul  --> device : 200 {"manifest": "..."}
}

usecase "Save progress" "The app saves a pause or stop marker: degraded experience if lost" {
  device -> zuul : PUT /progress (priority degraded)

  alt "Served" when "the API service has room for degraded-experience requests" {
    zuul  -> api    : PUT /progress
    api  --> zuul   : 204
    zuul --> device : 204
  } alt "Shed" when "the priority threshold is above this request's score" {
    zuul --> device : 503 {"maxRetries": 1, "retryAfterSeconds": 30}
  }
}

usecase "Send logs" "The app uploads logs and background data: non-critical" {
  device -> zuul : POST /logs (priority non-critical)

  alt "Served" when "the API service has room for non-critical requests" {
    zuul  -> api    : POST /logs
    api  --> zuul   : 202
    zuul --> device : 202
  } alt "Shed" when "the priority threshold is above this request's score" {
    zuul --> device : 503 {"maxRetries": 0, "retryAfterSeconds": 120}
  }
}
`,"../practice/problems/media-processing/given.proschi":`title "File Previews and Thumbnails" "Generates each file's thumbnail and preview once, in the background, and serves them many times from a CDN"

user      "User"           [Actor]
originals "Uploaded Files" [Object Storage] x4 @files "The files exactly as users uploaded them"

capacity {
  thumbnailer 100 rps latency 50ms cost 150 usd/month
  previewer   40 rps latency 500ms cost 300 usd/month
}

traffic {
  "Upload file"    1k rps
  "Pre-warm"       1k rps  mix "Thumbnail and preview" 60%, "Thumbnail only" 40%
  "View thumbnail" 50k rps mix "Edge hit" 95%, "Edge miss" 5%
  "Open preview"   2k rps  mix "Edge hit" 80%, "Pre-warmed" 18%, "Generated on view" 2%
}

requirements {
  p99 "Upload file" < 200ms
  p99 "View thumbnail" < 100ms
  p99 "Open preview" < 1500ms
  p99 "Pre-warm" < 3s
  availability "Upload file" >= 99.9%
  availability "View thumbnail" >= 99.99%
  durable "Upload file"
  survive any node failure
  cost <= 12500 usd/month
}

test "Uploads never wait for processing" {
  "Upload file" starts at user
  "Upload file" uses PUT on originals before responding
  "Upload file" calls any queue
  "Upload file" never waits for thumbnailer or previewer
  "Upload file" never calls thumbnailer or previewer
  "Pre-warm" starts at any queue
}

test "Each transformation has its own worker pool" {
  "Pre-warm" uses GET on originals before thumbnailer
  "Pre-warm" scenario "Thumbnail and preview" calls previewer
  "Pre-warm" scenario "Thumbnail only" never calls previewer
  "Pre-warm" writes derived before responding
  thumbnailer has replicas >= 2
  previewer has replicas >= 2
}

test "Views are served from stored outputs" {
  "View thumbnail" starts at user
  "View thumbnail" calls any cdn before derived
  "View thumbnail" never calls thumbnailer or previewer or originals
  "Open preview" calls any cdn before derived
  "Open preview" scenario "Pre-warmed" never calls previewer or originals
  "Open preview" calls derived before previewer
  "Open preview" scenario "Generated on view" writes derived before responding
}

test "Users reach only the API and the CDN" {
  no path from user to originals or derived or thumbnailer or previewer
}
`,"../practice/problems/media-processing/solution.proschi":`import "problem.proschi"

api         "Upload API"        [REST API]       x3 @files "Stores the uploaded file and enqueues its pre-warm job"
jobs        "Pre-warm Jobs"     [Message Queue]  x2 @processing "One job per uploaded file"
riviera     "Coordinator"       [Service]        x3 @processing "Checks for stored outputs, composes the work and dispatches each step to its worker pool"
thumbnailer "Thumbnail Workers" [Worker]         x15 @processing "Render 160x160 thumbnails, the only transformation they run"
previewer   "Preview Workers"   [Worker]         x24 @processing "Convert documents to PDF and render the pages as images"
derived     "Derived Outputs"   [Object Storage] x4 @serving "Thumbnails and preview pages, generated once, keyed by file version"
cdn         "CDN"               [CDN]            x2 @serving "Serves thumbnails and preview pages close to the user"

user    -> api         : HTTPS
user    -> cdn         : HTTPS
api     -> originals   : PUT
api     -> jobs        : enqueue
jobs    -> riviera     : consume
riviera -> originals   : GET
riviera -> thumbnailer : dispatch
riviera -> previewer   : dispatch
riviera -> derived     : PUT / GET
cdn     -> derived     : origin fetch
cdn     -> riviera     : preview origin

entity Output in derived "One derived output of one file version" {
  fileId    string key
  revision  int    key
  kind      string key
  createdAt time
}

decision "Pre-warm in the background" {
  because "The upload answers once the file is stored; the thumbnail and preview are made from a queue, so slow transformations never hold the upload"
  rejected "Render thumbnails and previews inside the upload" "Every upload would wait seconds for preview workers, and a busy worker pool would fail uploads"
}
decision "Generate once, serve many times" {
  because "Each output is stored the first time it is made and served from the CDN after that, so 50k thumbnail views a second never reach a worker"
  rejected "Transform on every view" "Every edge miss would run a worker: tens of times the worker fleet, and seconds of latency on a view"
}
decision "One worker pool per transformation" {
  because "Thumbnails take 50 ms and previews 500 ms; separate pools are sized and scaled for their own rate, and a backlog of previews never delays thumbnails"
  rejected "One pool for every transformation" "Cheap thumbnails queue behind expensive document conversions, and the pool cannot be sized for either"
}
decision "Pre-warm previews only for files likely to be opened" because "Preview work is the expensive part; files unlikely to be previewed get a thumbnail only, and the rare preview of one is generated while the user waits"

usecase "Upload file" "A user uploads a file" {
  user       -> api       : POST /files
  api        -> originals : PUT file
  originals --> api       : stored
  api       ->> jobs      : ENQUEUE pre-warm file 42 rev 7
  api       --> user      : 201 {"fileId": 42}
}

usecase "Pre-warm" "A coordinator generates a new file's outputs from the queue" {
  jobs       -> riviera   : pre-warm file 42 rev 7
  riviera    -> originals : GET file 42 rev 7
  originals --> riviera   : file

  alt "Thumbnail and preview" when "the file is likely to be previewed" {
    riviera      -> thumbnailer : RENDER thumbnail 160x160
    thumbnailer --> riviera     : thumbnail
    riviera      -> previewer   : CONVERT to PDF, RENDER pages
    previewer   --> riviera     : page images
    riviera      -> derived     : PUT thumbnail and preview pages
  } alt "Thumbnail only" when "the file is unlikely to be previewed" {
    riviera      -> thumbnailer : RENDER thumbnail 160x160
    thumbnailer --> riviera     : thumbnail
    riviera      -> derived     : PUT thumbnail
  }
  derived --> riviera : stored
  riviera --> jobs    : ack
}

usecase "View thumbnail" "A user's file list shows a thumbnail" {
  user -> cdn : GET /thumb/42/7/160x160

  alt "Edge hit" when "the thumbnail is cached at the edge" {
    cdn --> user : 200 thumbnail
  } alt "Edge miss" when "the edge has not seen it yet" {
    cdn      -> derived : GET thumb/42/7/160x160
    derived --> cdn     : thumbnail
    cdn     --> user    : 200 thumbnail
  }
}

usecase "Open preview" "A user opens a file's preview" {
  user -> cdn : GET /preview/42/7/page/1

  alt "Edge hit" when "the page is cached at the edge" {
    cdn --> user : 200 page image
  } alt "Pre-warmed" when "the preview was generated in the background" {
    cdn      -> riviera : GET preview 42 rev 7 page 1
    riviera  -> derived : GET preview/42/7/1
    derived --> riviera : page image
    riviera --> cdn     : page image
    cdn     --> user    : 200 page image
  } alt "Generated on view" when "the preview was not pre-warmed" {
    cdn        -> riviera   : GET preview 42 rev 7 page 1
    riviera    -> derived   : GET preview/42/7/1
    derived   --> riviera   : not found
    riviera    -> originals : GET file 42 rev 7
    originals --> riviera   : file
    riviera    -> previewer : CONVERT to PDF, RENDER pages
    previewer --> riviera   : page images
    riviera    -> derived   : PUT preview pages
    derived   --> riviera   : stored
    riviera   --> cdn       : page image
    cdn       --> user      : 200 page image
  }
}
`,"../practice/problems/metrics-ingest/given.proschi":`title "Metrics Ingest" "Takes 40 million datapoints a second and keeps them queryable on a fixed storage cluster"

collectors "Collectors"            [Actor]          "Prometheus and the M3 collector on every host; each request is a batch of 2,000 datapoints"
grafana    "Dashboards and alerts" [Actor]          "Grafana dashboards and the alert evaluators; each query reads recent series"
m3db       "M3DB"                  [NoSQL Database] x3 @storage "The time series store: every shard on three replicas"

traffic {
  "Emit metrics"     20k rps
  "Flush aggregates" 800 rps mix "All replicas up" 99.9%, "Replica down" 0.1%
  "Query"            1k rps
}

requirements {
  p99 "Emit metrics" < 40ms
  p99 "Query" < 80ms
  availability "Emit metrics" >= 99.99%
  availability "Query" >= 99.9%
  durable "Flush aggregates"
  survive any node failure
  cost <= 7500 usd/month
}

capacity {
  m3db shards 2 reads 5k rps writes 2k rps cost 700 usd/month
}

test "Ingest never waits for storage" {
  "Emit metrics" starts at collectors
  "Emit metrics" never calls any database
}

test "Only aggregates reach storage" {
  no path from collectors to m3db
  "Flush aggregates" starts at any service
  "Flush aggregates" writes m3db before responding
}

test "A quorum write survives a replica that is down" {
  "Flush aggregates" has scenario "Replica down"
  "Flush aggregates" handles failure of m3db
}

test "Queries go through the query tier" {
  "Query" starts at grafana
  "Query" calls any service before m3db
  no path from grafana to m3db
}
`,"../practice/problems/metrics-ingest/solution.proschi":`import "problem.proschi"

aggregators "M3 Aggregator" [Go] x16 @ingest "Rolls datapoints up in memory by the rules, sharded by series id, and flushes once per resolution"
query       "M3 Query"      [Go] x3 @query "Runs PromQL and M3QL queries against M3DB"

collectors  -> aggregators : batches of datapoints
aggregators -> m3db        : quorum writes
grafana     -> query       : PromQL over HTTP
query       -> m3db        : fetch series

entity Series in m3db "One aggregated time series in one namespace (resolution and retention)" {
  seriesId   string key
  namespace  string key
  tags       json
  blockStart time   key
  datapoints bytes
}

decision "Aggregate before storage" {
  because "Rollup rules drop the tags no one queries (the host, the instance) and downsample to the stored resolutions, so 25 datapoints in leave as one: the storage cluster takes 1.6M datapoints a second instead of 40M"
  rejected "Store every raw datapoint" "Twenty-five times the writes, three times over for replication: the cluster would need many times its shards"
}
decision "Aggregate in memory, off the collectors' path" {
  because "A collector's batch is answered as soon as an aggregator has added it to its open windows; storage latency and storage failures never slow the hosts down"
  rejected "Write through to M3DB on every batch" "Every collector would wait for a quorum write, and M3DB would take the raw volume again"
}
decision "Replication factor 3, majority writes" {
  because "A write succeeds once two of the three replicas of its shard acknowledge it, so a replica that is down or restarting costs nothing but its own catch-up"
  rejected "Wait for all three replicas" "One slow or dead replica would fail or stall every flush to its shard"
  rejected "One replica" "Losing a disk loses the shard's history"
}
decision "A query tier in front of M3DB" because "Dashboards and alerts speak PromQL; the query tier finds the shards that hold the series, reads them and computes the result, so clients never know the cluster's layout"

usecase "Emit metrics" "A host sends a batch of datapoints" {
  collectors   -> aggregators : POST /write batch of 2,000 datapoints
  aggregators --> collectors  : 200
}

usecase "Flush aggregates" "At a resolution boundary, an aggregator writes the closed windows to M3DB" {
  alt "All replicas up" when "every replica of the shard answers" {
    aggregators -> m3db        : x3 WRITE 2,000 aggregated datapoints
    m3db       --> aggregators : majority acked
  } alt "Replica down" when "one replica of the shard is down" {
    aggregators -> m3db        : x2 WRITE 2,000 aggregated datapoints
    aggregators -x m3db        : WRITE to the third replica
    m3db       --> aggregators : majority acked
  }
}

usecase "Query" "A dashboard panel or an alert reads a series" {
  grafana -> query   : GET /api/v1/query_range?query=rate(http_requests_total[1m])
  query   -> m3db    : x2 FETCH series blocks
  m3db   --> query   : datapoints
  query  --> grafana : 200 {"resultType": "matrix"}
}
`,"../practice/problems/multi-region-active-active/given.proschi":`title "Multi-Region Active-Active" "Serves every member from two US regions at once, and lets either one take all the traffic when the other fails"

viewer "Member Device" [Actor] "Phones, TVs and browsers running the Netflix app"
dns    "Geo DNS"       [DNS]   "Directional records (UltraDNS) over Route53 CNAMEs; Denominator switches them"

traffic {
  "Browse"             8k rps mix "East › Hit" 45%, "East › Miss" 5%, "West › Hit" 45%, "West › Miss" 5%
  "Save progress"      2k rps mix "East" 50%, "West" 50%
  "Browse in failover" 8k rps mix "East evacuated › Hit" 35%, "East evacuated › Miss" 15%, "West evacuated › Hit" 35%, "West evacuated › Miss" 15%
}

requirements {
  p99 "Browse" < 100ms
  p99 "Save progress" < 130ms
  p99 "Browse in failover" < 100ms
  availability >= 99.99%
  durable "Save progress"
  survive any node failure
  cost <= 5000 usd/month
}

test "DNS picks the region" {
  "Browse" starts at viewer
  "Save progress" starts at viewer
  "Browse in failover" starts at viewer
  "Browse" calls dns before any gateway
  "Save progress" calls dns before any gateway
  "Browse in failover" calls dns before any gateway
  no path from viewer to any service or any cache or any database
}

test "Both regions serve live traffic" {
  "Browse" scenario "East › Miss" calls eastZuul before eastDb
  "Browse" scenario "East › Miss" never calls westZuul or westApi or westCache or westDb
  "Browse" scenario "West › Miss" calls westZuul before westDb
  "Browse" scenario "West › Miss" never calls eastZuul or eastApi or eastCache or eastDb
  "Browse" scenario "East › Hit" never calls westZuul or westApi or westCache or westDb
  "Browse" scenario "West › Hit" never calls eastZuul or eastApi or eastCache or eastDb
}

test "Writes replicate to the other region asynchronously" {
  "Save progress" scenario "East" writes eastDb before responding
  "Save progress" scenario "West" writes westDb before responding
  "Save progress" scenario "East" calls westDb
  "Save progress" scenario "West" calls eastDb
  "Save progress" scenario "East" uses DELETE on eastCache
  "Save progress" scenario "East" uses DELETE on westCache
  "Save progress" scenario "West" uses DELETE on westCache
  "Save progress" scenario "West" uses DELETE on eastCache
  "Save progress" scenario "East" never waits for westZuul or westApi or westCache or westDb
  "Save progress" scenario "West" never waits for eastZuul or eastApi or eastCache or eastDb
}

test "Evacuated traffic stays out of the failed region" {
  "Browse in failover" scenario "East evacuated › Miss" calls westZuul before westDb
  "Browse in failover" scenario "East evacuated › Miss" never calls eastZuul or eastApi or eastCache or eastDb
  "Browse in failover" scenario "West evacuated › Miss" calls eastZuul before eastDb
  "Browse in failover" scenario "West evacuated › Miss" never calls westZuul or westApi or westCache or westDb
  "Browse in failover" scenario "East evacuated › Hit" never calls eastZuul or eastApi or eastCache or eastDb
  "Browse in failover" scenario "West evacuated › Hit" never calls westZuul or westApi or westCache or westDb
}
`,"../practice/problems/multi-region-active-active/solution.proschi":`import "problem.proschi"

eastZuul  "Zuul, US-East"         [API Gateway] x3 @east "Edge gateway of US-East-1: routes, and sheds load when the region is overrun"
eastApi   "Playback API, US-East" [Service]     x7 @east "Stateless: any instance serves any member, so it can absorb the other region's members"
eastCache "EVCache, US-East"      [Memcached]   x2 @east "Memcached in front of Cassandra; filled by local reads only"
eastDb    "Cassandra, US-East"    [Cassandra]   x2 @east "Every member's data; written at LOCAL_QUORUM, replicated to US-West asynchronously"

westZuul  "Zuul, US-West"         [API Gateway] x3 @west "Edge gateway of US-West-2: routes, and sheds load when the region is overrun"
westApi   "Playback API, US-West" [Service]     x7 @west "Stateless: any instance serves any member, so it can absorb the other region's members"
westCache "EVCache, US-West"      [Memcached]   x2 @west "Memcached in front of Cassandra; filled by local reads only"
westDb    "Cassandra, US-West"    [Cassandra]   x2 @west "Every member's data; written at LOCAL_QUORUM, replicated to US-East asynchronously"

viewer   -> dns       : resolve api.netflix.com
viewer   -> eastZuul  : HTTPS
viewer   -> westZuul  : HTTPS
eastZuul -> eastApi   : HTTP
westZuul -> westApi   : HTTP
eastApi  -> eastCache : memcached
westApi  -> westCache : memcached
eastApi  -> eastDb    : CQL
westApi  -> westDb    : CQL
eastDb   -> westDb    : async replication
westDb   -> eastDb    : async replication
eastApi  -> westCache : invalidate (via SQS)
westApi  -> eastCache : invalidate (via SQS)

entity Bookmark in eastDb "Where a member stopped watching; one copy per region, kept in step by replication" {
  member_id  uuid key
  video_id   int  key
  position_s int
  updated_at time
}

decision "Active-active across two US regions" {
  because "A bad deploy or a broken dependency can take out a whole region; with both regions serving, members of the failed one are moved by DNS to a region that is already running and warm"
  rejected "Active-passive with a standby region" "The standby serves nothing, so nobody knows it works until the day it is needed, and its caches are empty"
  rejected "One region, more Availability Zones" "Zones protect against a data centre failing, not against a bad change rolled out to the whole region"
}
decision "Each region sized for all the traffic" {
  because "On failover the surviving region takes its own members and the other region's: 8k browse requests and 2k writes a second, with a colder cache"
  rejected "Size each region for its half" "Fine every day, and saturated on the one day the design exists for"
}
decision "Replicate asynchronously" {
  because "A write is acknowledged once the local Cassandra quorum has it; waiting for the other region would put a cross-country round trip, and that region's health, on every write"
  rejected "Write to both regions before answering" "Every write waits on the other region, and fails when the link between them does"
}
decision "Invalidate the other region's cache" because "EVCache is not replicated; a write sends a delete for the key to the other region (via SQS), and the next read there falls through to Cassandra"
decision "DNS steers members" because "Geo-directional records send each part of North America to one region; failover moves a Route53 CNAME instead of reconfiguring territories"

usecase "Browse" "A member opens the home screen; read from the local region only" {
  viewer -> dns : resolve api.netflix.com
  alt "East" when "member in the eastern half" {
    viewer   -> eastZuul : GET /home
    eastZuul -> eastApi  : GET /home
    alt "Hit" {
      eastApi -> eastCache : GET member rows
    } alt "Miss" when "not in US-East EVCache" {
      eastApi -> eastCache : GET member rows
      eastApi -> eastDb    : SELECT at LOCAL_QUORUM
      eastApi -> eastCache : SET member rows
    }
    eastApi  --> eastZuul : 200
    eastZuul --> viewer   : 200 home screen
  } alt "West" when "member in the western half" {
    viewer   -> westZuul : GET /home
    westZuul -> westApi  : GET /home
    alt "Hit" {
      westApi -> westCache : GET member rows
    } alt "Miss" when "not in US-West EVCache" {
      westApi -> westCache : GET member rows
      westApi -> westDb    : SELECT at LOCAL_QUORUM
      westApi -> westCache : SET member rows
    }
    westApi  --> westZuul : 200
    westZuul --> viewer   : 200 home screen
  }
}

usecase "Save progress" "The player saves where the member stopped; acknowledged by the local region" {
  viewer -> dns : resolve api.netflix.com
  alt "East" {
    viewer    -> eastZuul  : PUT /bookmark
    eastZuul  -> eastApi   : PUT /bookmark
    eastApi   -> eastDb    : INSERT bookmark at LOCAL_QUORUM
    eastApi   -> eastCache : DELETE bookmark
    eastApi  --> eastZuul  : 204
    eastZuul --> viewer    : 204
    eastDb   ->> westDb    : INSERT replicated bookmark
    eastApi  ->> westCache : DELETE bookmark (via SQS)
  } alt "West" {
    viewer    -> westZuul  : PUT /bookmark
    westZuul  -> westApi   : PUT /bookmark
    westApi   -> westDb    : INSERT bookmark at LOCAL_QUORUM
    westApi   -> westCache : DELETE bookmark
    westApi  --> westZuul  : 204
    westZuul --> viewer    : 204
    westDb   ->> eastDb    : INSERT replicated bookmark
    westApi  ->> eastCache : DELETE bookmark (via SQS)
  }
}

usecase "Browse in failover" "One region is evacuated: DNS sends all its members to the other" {
  viewer -> dns : resolve api.netflix.com
  alt "East evacuated" when "US-East is failed over" {
    viewer   -> westZuul : GET /home
    westZuul -> westApi  : GET /home
    alt "Hit" {
      westApi -> westCache : GET member rows
    } alt "Miss" when "an eastern member, not yet in US-West EVCache" {
      westApi -> westCache : GET member rows
      westApi -> westDb    : SELECT at LOCAL_QUORUM
      westApi -> westCache : SET member rows
    }
    westApi  --> westZuul : 200
    westZuul --> viewer   : 200 home screen
  } alt "West evacuated" when "US-West is failed over" {
    viewer   -> eastZuul : GET /home
    eastZuul -> eastApi  : GET /home
    alt "Hit" {
      eastApi -> eastCache : GET member rows
    } alt "Miss" when "a western member, not yet in US-East EVCache" {
      eastApi -> eastCache : GET member rows
      eastApi -> eastDb    : SELECT at LOCAL_QUORUM
      eastApi -> eastCache : SET member rows
    }
    eastApi  --> eastZuul : 200
    eastZuul --> viewer   : 200 home screen
  }
}
`,"../practice/problems/nearby-search/given.proschi":`title "Nearby Search" "Finds recommendations within a user's search radius from a location-sharded index balanced by load"

app      "Tinder App" [Actor]    "Opens recommendations and reports the user's location"
profiles "Profiles"   [DynamoDB] x3 @source "The source of truth for every user's profile and last known location"

traffic {
  "Recommend"       6k rps mix "Dense metro" 40%, "Elsewhere" 60%
  "Update location" 3k rps
  "Index location"  3k rps mix "Dense metro" 40%, "Elsewhere" 55%, "Moved geoshard" 5%
}

requirements {
  p99 "Recommend" < 150ms
  p99 "Update location" < 80ms
  availability "Recommend" >= 99.9%
  availability "Update location" >= 99.9%
  durable "Update location"
  survive any node failure
  cost <= 13500 usd/month
}

test "Searches go through the geo router" {
  "Recommend" starts at app
  "Recommend" calls router before any search
  "Recommend" never calls profiles
  no path from any client to any search
}

test "A search visits only the geoshards around the searcher" {
  "Recommend" scenario "Dense metro" calls metro
  "Recommend" scenario "Dense metro" never calls regional
  "Recommend" scenario "Elsewhere" calls regional
  "Recommend" scenario "Elsewhere" never calls metro
}

test "Location updates reach the geoshards through the stream" {
  "Update location" starts at app
  "Update location" writes profiles before responding
  "Update location" calls any broker
  "Update location" never calls any search
  "Index location" starts at any broker
}

test "A user who moves leaves the old geoshard" {
  "Index location" scenario "Moved geoshard" uses DELETE on regional
  "Index location" scenario "Moved geoshard" uses UPSERT on metro
}

test "Every geoshard has a replica" {
  metro has replicas >= 2
  regional has replicas >= 2
}
`,"../practice/problems/nearby-search/solution.proschi":`import "problem.proschi"

api      "Recommendations API" [REST API]      x8 @serve "Takes searches and location updates, applies the user's preferences"
router   "Geo Router"          [Service]       x6 @serve "Covers the search circle with S2 cells, maps them to geoshards, fans out and merges"
metro    "Metro Geoshards"     [Elasticsearch] x3 @index "Small geoshards that split the dense metros: 3 geoshards, each with a primary and 2 replicas"
regional "Regional Geoshards"  [Elasticsearch] x3 @index "Large geoshards for everywhere else: 4 geoshards, each with a primary and 2 replicas"
changes  "Location Changes"    [Kafka]         x3 @write "Location changes, partitioned by user id so one user's changes stay in order"
indexer  "Geo Indexer"         [Worker]        x4 @write "Maps the new location to its geoshard and updates the index"

capacity {
  metro    shards 3
  regional shards 4
}

app     -> api      : HTTPS
api     -> router   : gRPC
api     -> profiles : write location
api     -> changes  : produce
router  -> metro    : _search
router  -> regional : _search
changes -> indexer  : consume
indexer -> metro    : index, delete
indexer -> regional : index, delete

entity User in profiles "A user's profile and last known location" {
  userId   int key
  lat      float
  lng      float
  cellId   int
  geoshard string
}

entity UserDocument in metro "A searchable user: location, S2 cell, age and the fields the filters need" {
  userId int key
  cellId int
  lat    float
  lng    float
  age    int
}

entity LocationChange in changes "A user's new location, keyed by user id" {
  userId    int key
  lat       float
  lng       float
  changedAt time
}

decision "Shard the index by location" {
  because "A search only wants users within the searcher's radius, so users who live near each other share a geoshard and a search reads the few geoshards its circle covers"
  rejected "Shard by user id" "Every search must visit every shard and merge, so each shard serves every query and adding shards adds no query capacity"
  rejected "One index for everyone" "Every search scans users on other continents that it then filters out"
}
decision "Balance geoshards by load, not by area" {
  because "S2 cells are grouped into geoshards of about equal load (users and searches), so a dense metro is split into several small geoshards while a whole sparse region shares one"
  rejected "Equal-area geoshards" "The cell over a big city holds a large share of the users and searches; its geoshard runs hot while rural geoshards sit idle"
}
decision "Size each geoshard group for its own load" because "The metro geoshards take 40% of the searches on less than 1% of the land; they get their own shards and replicas"
decision "Update the index from a stream" {
  because "The user's write is the profile; the index follows a moment later, so a busy geoshard never slows a location update"
  rejected "Write the geoshard inside the update" "A move between geoshards is a delete and an insert on two indexes inside the user's request"
}
decision "Partition location changes by user id" because "One user's changes reach one consumer in order, so a quick trip back and forth cannot leave the user in the wrong geoshard"

usecase "Recommend" "A user opens the app and gets people within their search radius" {
  app -> api    : GET /recs?radius=50mi
  api -> router : Search(lat 40.73, lng -73.99, radius 50mi, age 25-35)

  alt "Dense metro" when "the searcher's circle lies in a dense metro" {
    router -> metro  : x3 _search users in the covering S2 cells, filtered by age
    metro --> router : candidates
  } alt "Elsewhere" when "the searcher's circle lies in a sparse region" {
    router    -> regional : x3 _search users in the covering S2 cells, filtered by age
    regional --> router   : candidates
  }

  router --> api : merged candidates
  api    --> app : 200 recommendations
}

usecase "Update location" "The app reports where the user is now" {
  app       -> api      : PUT /me/location {"lat": 40.73, "lng": -73.99}
  api       -> profiles : UpdateItem user 7731 SET lat, lng, cellId
  profiles --> api      : ok
  api      ->> changes  : PUBLISH LocationChanged user 7731
  api      --> app      : 204
}

usecase "Index location" "The indexer puts the user in the geoshard that owns their S2 cell" {
  changes -> indexer : LocationChanged user 7731

  alt "Dense metro" when "the user stayed in a metro geoshard" {
    indexer -> metro   : UPSERT user 7731 with its new cell
    metro  --> indexer : ok
  } alt "Elsewhere" when "the user stayed in a regional geoshard" {
    indexer   -> regional : UPSERT user 7731 with its new cell
    regional --> indexer  : ok
  } alt "Moved geoshard" when "the new cell belongs to another geoshard" {
    indexer   -> regional : DELETE user 7731 from the old geoshard
    regional --> indexer  : ok
    indexer   -> metro    : UPSERT user 7731 into the new geoshard
    metro    --> indexer  : ok
  }

  indexer --> changes : commit offset
}
`,"../practice/problems/news-feed/given.proschi":`title "News Feed" "Shows each user the newest posts of the people they follow"

user  "User"         [Actor]
graph "Social Graph" [REST API] x4 @social "Who follows whom; already exists"

capacity {
  graph latency 50ms
}

traffic {
  "Read feed"    10k rps
  "Publish post" 500 rps
}

requirements {
  p99 "Read feed" < 50ms
  p99 "Publish post" < 90ms
  availability "Read feed" >= 99.9%
  durable "Publish post"
  survive any node failure
  cost <= 4000 usd/month
}

test "Reading the feed never queries a database" {
  "Read feed" calls any cache
  "Read feed" never calls any database or graph
}

test "Posts are stored before they reach any feed" {
  "Publish post" writes any database before responding
  "Publish post" calls any database before any cache
  "Publish post" responds 201
}

test "Fan-out runs behind a queue" {
  "Publish post" never waits for graph or any cache
  "Publish post" calls any queue before graph
  "Publish post" calls any cache after graph
}
`,"../practice/problems/news-feed/solution.proschi":`import "problem.proschi"

lb        "Load Balancer"  [AWS Load Balancer] x2 @feed
api       "Feed API"       [REST API]          x9 @feed "Publishes posts and serves feeds"
posts     "Posts DB"       [Cassandra]         x2 @feed "Every post, partitioned by author"
events    "Post Events"    [Kafka]             x2 @feed "PostCreated events for the fan-out"
fanout    "Fan-out Worker" [Worker]            x2 @feed "Pushes each new post into its followers' feeds"
feeds     "Feed Cache"     [Redis]             x3 @feed "The newest 500 post ids of every active user"
postCache "Post Cache"     [Redis]             x2 @feed "Recent posts by id, so feeds can be shown without the database"

user   -> lb
lb     -> api       : HTTPS
api    -> posts     : write
api    -> events    : produce
events -> fanout    : consume
fanout -> graph     : followers
fanout -> postCache : SET
fanout -> feeds     : ZADD
api    -> feeds     : ZREVRANGE
api    -> postCache : MGET

entity Post in posts "One post" {
  id        string key
  authorId  string index
  text      string
  createdAt time
}

entity Feed in feeds "A sorted set of post ids per user, newest first, capped at 500" {
  userId string key
  postId string
  score  time
}

entity CachedPost in postCache "A post as the feed shows it" {
  id     string key
  author string
  text   string
}

decision "Fan-out on write" {
  because "Reads outnumber posts 20:1; building each feed when a post is published makes every read two cache lookups"
  rejected "Fan-out on read" "Every read would ask the graph for up to 5,000 followees and merge their posts from the database"
}
decision "Fan-out behind a queue" {
  because "Listing followers alone takes 50 ms and each post goes to ~200 feeds; the author gets 201 once the post is stored and the event is queued"
  rejected "Fan-out inside the request" "Publishing would wait for the graph and hundreds of cache writes"
}
decision "Three feed cache nodes" {
  because "500 posts a second times 200 followers is 100k ZADDs a second on top of 10k reads; three nodes keep that under 40%, and the two left after a failure under 60%"
  rejected "Two nodes" "One node alone cannot take 110k operations a second when the other fails"
}
decision "Store first, then fan out" because "A feed may only point at posts the database already holds; a failed fan-out is retried from the queue"
decision "Celebrities are out of scope" because "With at most 5,000 followers pure fan-out on write works; huge accounts would need their posts merged at read time"

usecase "Publish post" "Store a post and push it into the followers' feeds" {
  user    -> lb        : POST /posts json {"text": "Shipped the new release!"}
  lb      -> api       : POST /posts
  api     -> posts     : INSERT Post p_981
  posts  --> api       : ok
  api     -> events    : PUBLISH PostCreated p_981
  events --> api       : ack
  api    --> lb        : 201 {"id": "p_981"}
  lb     --> user      : 201 {"id": "p_981"}
  events ->> fanout    : PostCreated p_981
  fanout  -> graph     : GET /users/7/followers
  graph  --> fanout    : 200 [~200 follower ids]
  fanout  -> postCache : SET post:p_981
  fanout  -> feeds     : x200 ZADD feed:{follower} p_981
}

usecase "Read feed" "Show the newest posts of the people a user follows" {
  user       -> lb        : GET /feed
  lb         -> api       : GET /feed
  api        -> feeds     : ZREVRANGE feed:42 0 49
  feeds     --> api       : 50 post ids
  api        -> postCache : MGET post:p_981 …
  postCache --> api       : 50 posts
  api       --> lb        : 200 {"posts": [...]}
  lb        --> user      : 200 {"posts": [...]}
}
`,"../practice/problems/notification-fanout/given.proschi":`title "Notification Fan-out" "Turns order events into email, SMS and push notifications"

orders    "Order Service"       [REST API]        x4 @orders "Emits events when an order ships, is delayed or arrives"
prefs     "Preferences"         [REST API]        x3 @accounts "Each user's channel and opt-outs; already exists"
email     "Email Provider"      [Email Service]
sms       "SMS Provider"        [SMS Service]
smsBackup "Backup SMS Provider" [SMS Service]
push      "Push Provider"       [Third Party API] "APNs and FCM"

capacity {
  email     2k rps
  sms       500 rps
  smsBackup 500 rps
  push      10k rps
}

traffic {
  "Notify"  1500 rps
  "Deliver" 1500 rps mix "Email" 55%, "Push" 30%, "SMS" 10%, "SMS failover" 1%, "Opted out" 4%
}

requirements {
  p99 "Notify" < 50ms
  availability "Notify" >= 99.95%
  durable "Notify"
  survive any node failure
  survive failure of sms
  cost <= 2000 usd/month
}

test "The Order Service never waits for a provider" {
  "Notify" never waits for any external
  "Notify" writes any queue before responding
  no path from orders to any external
}

test "Workers take events from the queue" {
  "Deliver" starts at any queue
}

test "Preferences are checked before anything is sent" {
  "Deliver" calls prefs before any external
  "Deliver" scenario "Opted out" never calls any external
}

test "Each channel goes out through its provider" {
  "Deliver" scenario "Email" uses SEND on email
  "Deliver" scenario "Push" uses SEND on push
  "Deliver" scenario "SMS" uses SEND on sms
}

test "SMS fails over to the backup provider" {
  "Deliver" handles failure of sms
  "Deliver" scenario "SMS failover" uses SEND on smsBackup after sms
}
`,"../practice/problems/notification-fanout/solution.proschi":`import "problem.proschi"

events "Notification Queue"  [AWS SQS] x2 @notify "Accepted events; redelivered until a worker deletes them"
worker "Notification Worker" [Worker]  x3 @notify "Checks preferences and calls the providers"

orders -> events    : SendMessage
events -> worker    : deliver
worker -> prefs     : HTTPS
worker -> email     : send
worker -> sms       : send
worker -> smsBackup : send
worker -> push      : send

entity NotificationEvent in events "One event to turn into a notification" {
  id     string key
  userId string
  type   string
  data   json
}

decision "Hand events over through a queue" {
  because "Providers take ~200 ms and fail; the Order Service only waits for SQS to store the event (~5 ms)"
  rejected "Call the providers from the Order Service" "Every order update would wait for, and fail with, a third party"
}
decision "Fail over SMS to a second provider" {
  because "SMS has no other route to the user; a timeout on the primary is retried once on the backup"
  rejected "Retry the primary only" "During an outage every SMS waits in the queue until the provider is back"
}
decision "At-least-once delivery" because "A worker deletes the event only after a provider accepted it; the event id is the provider's idempotency key, so a redelivered event is not sent twice"

usecase "Notify" "Hand an order event over" {
  orders  -> events : SEND OrderShipped {"userId": 42, "orderId": 981}
  events --> orders : 200 queued
}

usecase "Deliver" "Turn an accepted event into a notification on the user's channel" {
  events -> worker : OrderShipped {"userId": 42, "orderId": 981}
  worker -> prefs  : GET /users/42/preferences

  alt "Email" when "the user prefers email" {
    prefs  --> worker : 200 {"channel": "email"}
    worker  -> email  : send "Your order is on its way"
    email  --> worker : 202
    worker --> events : delete
  } alt "Push" when "the user prefers push" {
    prefs  --> worker : 200 {"channel": "push"}
    worker  -> push   : send "Your order is on its way"
    push   --> worker : 200
    worker --> events : delete
  } alt "SMS" when "the user prefers SMS" {
    prefs  --> worker : 200 {"channel": "sms"}
    worker  -> sms    : send "Your order is on its way"
    sms    --> worker : 202
    worker --> events : delete
  } alt "SMS failover" when "the SMS provider times out" {
    prefs     --> worker    : 200 {"channel": "sms"}
    worker     -x sms       : send "Your order is on its way"
    worker     -> smsBackup : send "Your order is on its way"
    smsBackup --> worker    : 202
    worker    --> events    : delete
  } alt "Opted out" when "the user turned these notifications off" {
    prefs  --> worker : 200 {"orderShipped": "off"}
    worker --> events : delete
  }
}
`,"../practice/problems/notion-sharding/given.proschi":`title "Notion Sharding" "Splits Notion's Postgres monolith by workspace so that every shard keeps up"

web       "API Servers" [Actor]   "Notion's TypeScript API fleet; it decides which shard a query goes to"
pgbouncer "PgBouncer"   [Service] x10 @data "Pools the API servers' connections to Postgres"

capacity {
  pgbouncer 50k rps latency 1ms cost 100 usd/month
}

traffic {
  "Load page"  200k rps
  "Edit block" 100k rps
}

requirements {
  p99 "Load page" < 70ms
  p99 "Edit block" < 70ms
  availability >= 99.95%
  durable "Edit block"
  survive any node failure
  cost <= 30000 usd/month
}

test "Queries go through PgBouncer" {
  "Load page" starts at web
  "Edit block" starts at web
  "Load page" calls pgbouncer before [PostgreSQL]
  "Edit block" calls pgbouncer before [PostgreSQL]
  no path from web to any database
}

test "Blocks stay in Postgres" {
  "Load page" uses SELECT on [PostgreSQL]
  "Edit block" writes [PostgreSQL] before responding
}
`,"../practice/problems/notion-sharding/solution.proschi":`import "problem.proschi"

db "Block Store" [PostgreSQL] x2 @data "480 logical shards (one schema each), 15 per physical database; a primary and a replica each"

capacity {
  db shards 32
}

web       -> pgbouncer : SQL to the workspace's shard
pgbouncer -> db        : pooled connections

entity Block in db "Everything in Notion is a block: a page, a paragraph, a to-do" {
  id          uuid key
  space_id    uuid index
  parent_id   uuid index
  type        string
  properties  json
  last_edited time
}
entity Comment in db "Lives on the same shard as the blocks it is about" {
  id        uuid key
  space_id  uuid index
  parent_id uuid index
  text      string
}

decision "Partition by workspace id" {
  because "Every block, comment and discussion belongs to one workspace, and nearly every query asks about one workspace: loading a page or saving an edit touches one shard"
  rejected "Partition by block id" "A page's blocks land on every shard, so loading one page asks all of them"
  rejected "Partition by user id" "A workspace is shared by many users; their pages would be scattered"
}
decision "480 logical shards on 32 databases" {
  because "The application maps workspace to one of 480 schemas, and schemas to databases; 480 divides evenly into 32, 48, 96 or 120 databases, so adding capacity later moves whole schemas without re-hashing a row"
  rejected "One database per logical shard" "480 machines to run while most would sit idle"
}
decision "Shards, not read replicas" {
  because "Writes go to one primary per shard: 100k edits a second need about 30 primaries at 5k each, and read replicas add none"
  rejected "A bigger monolith with more replicas" "Every edit still lands on one primary, whose writes saturate long before its reads"
}
decision "Route in the application, pool in PgBouncer" because "The API computes the shard from the workspace id; PgBouncer keeps the number of Postgres connections bounded as the API fleet grows"

usecase "Load page" "A user opens a page; its blocks are read from the workspace's shard" {
  web        -> pgbouncer : SELECT blocks WHERE space_id = $1 AND parent_id = $2
  pgbouncer  -> db        : SELECT blocks WHERE space_id = $1 AND parent_id = $2
  db        --> pgbouncer : the 120 rows
  pgbouncer --> web       : the 120 rows
}

usecase "Edit block" "A user types into a block; the change is saved to the workspace's shard" {
  web        -> pgbouncer : UPDATE block SET properties WHERE space_id = $1 AND id = $2
  pgbouncer  -> db        : UPDATE block SET properties WHERE space_id = $1 AND id = $2
  db        --> pgbouncer : UPDATE 1
  pgbouncer --> web       : UPDATE 1
}
`,"../practice/problems/pastebin/given.proschi":`title "Pastebin" "Stores text pastes and serves them to anyone with the link"

user "User" [Actor]

traffic {
  "Read paste"   5k rps mix "Cached" 90%, "Not cached" 9%, "Expired" 1%
  "Create paste" 50 rps
}

requirements {
  p99 "Read paste" < 100ms
  p99 "Create paste" < 300ms
  p99 "Read paste" scenario "Cached" < 30ms
  availability "Read paste" >= 99.9%
  durable "Create paste"
  survive any node failure
  cost <= 6000 usd/month
}

test "Paste text lives in object storage" {
  "Create paste" writes any storage before responding
  "Read paste" scenario "Not cached" uses GET on any storage
}

test "Metadata lives in a database" {
  "Create paste" writes any database before responding
  "Create paste" responds 201
}

test "Popular pastes are served by the CDN" {
  "Read paste" calls any cdn with GET /{id}
  "Read paste" scenario "Cached" calls any cdn
  "Read paste" scenario "Cached" never calls any service or any database or any storage
}

test "Expiry is checked before the text is fetched" {
  "Read paste" calls any database before any storage
  "Read paste" scenario "Not cached" uses GET on any storage after any database
  "Read paste" scenario "Expired" never calls any storage
  "Read paste" scenario "Expired" responds 404
}
`,"../practice/problems/pastebin/solution.proschi":`import "problem.proschi"

cdn    "CDN"          [AWS CloudFront] x2 @pastes "Caches pastes at the edge for a few minutes"
api    "Paste API"    [REST API]       x2 @pastes "Creates pastes and serves the ones the CDN misses"
meta   "Paste DB"     [PostgreSQL]     x2 @pastes "One row per paste: id, size, expiry, where its text is"
bodies "Paste Bodies" [AWS S3]         x2 @pastes "The text of every paste, one object per paste"

user -> cdn
cdn  -> api    : HTTPS (origin)
api  -> meta   : read / write
api  -> bodies : GET / PUT object

entity Paste in meta "What the service knows about a paste" {
  id        string key
  bodyKey   string
  sizeBytes int
  createdAt time
  expiresAt time   index
}

entity PasteBody in bodies "The text, stored as is" {
  key  string key
  text string
}

decision "Text in object storage, metadata in PostgreSQL" {
  because "80 TB of blobs up to 10 MB are cheap and durable in S3; the database only holds small rows it can index by expiry"
  rejected "Text in the database" "Bloats every row, backups and replicas with megabytes nobody queries"
}
decision "Serve reads through a CDN" {
  because "A shared link is opened by many readers within minutes; the edge answers 90% of reads in a few milliseconds without touching the API, and the text it sends to readers costs $0.02/GB instead of the $0.09/GB the API would pay"
  rejected "Redis behind the API" "Every read still crosses the load balancer and the API: too slow for 30 ms at p99, and the API must take all 5k rps"
  rejected "Serve every read from S3" "Every read waits for the API, the database and S3: about 200 ms at p99 instead of 80, and S3 runs at half its request rate"
}
decision "Short CDN lifetime" because "Caching for 5 minutes keeps an expired paste visible for at most 5 minutes past its expiry"

usecase "Create paste" "Store a paste and return its id" {
  user    -> cdn    : ~10KB POST /pastes json {"text": "panic: runtime error", "expiresIn": "1d"}
  cdn     -> api    : ~10KB POST /pastes
  api     -> bodies : ~10KB PUT pastes/k7Qz2
  bodies --> api    : 200
  api     -> meta   : INSERT Paste k7Qz2
  meta   --> api    : ok
  api    --> cdn    : 201 {"id": "k7Qz2"}
  cdn    --> user   : 201 {"id": "k7Qz2"}
}

usecase "Read paste" "Show the text of a paste" {
  user -> cdn : ~10KB GET /k7Qz2

  alt "Cached" when "the paste was read in the last few minutes" {
    cdn --> user : 200 text
  } alt "Not cached" when "nobody read it lately" {
    cdn     -> api    : ~10KB GET /k7Qz2
    api     -> meta   : SELECT Paste k7Qz2
    meta   --> api    : expires tomorrow
    api     -> bodies : ~10KB GET pastes/k7Qz2
    bodies --> api    : text
    api    --> cdn    : 200 text (Cache-Control: max-age=300)
    cdn    --> user   : 200 text
  } alt "Expired" when "the paste is past its expiry" {
    cdn   -> api  : GET /k7Qz2
    api   -> meta : SELECT Paste k7Qz2
    meta --> api  : expired yesterday
    api  --> cdn  : 404
    cdn  --> user : 404 {"error": "expired"}
  }
}
`,"../practice/problems/payments/given.proschi":`title "Payments" "Charges a card exactly once per checkout, even when clients retry and the gateway fails"

shopper "Shopper"         [Actor]
gateway "Payment Gateway" [Payment Gateway] "External card processor; slow, and sometimes times out"
ledger  "Ledger API"      [gRPC]            x3 @finance "Double-entry ledger; only approved money is booked here"

capacity {
  gateway 5k rps latency 250ms
}

traffic {
  "Checkout"     1k rps mix "Charged" 94.5%, "Replay" 5%, "Gateway down" 0.5%
  "Retry charge" 5 rps
}

requirements {
  p99 "Checkout" < 1500ms
  p99 "Checkout" scenario "Replay" < 100ms
  availability "Checkout" >= 99.95%
  durable "Checkout"
  survive any node failure
  cost <= 2500 usd/month
}

test "The payment is recorded in a strong store before the card is charged" {
  "Checkout" calls any strong store before gateway
  "Checkout" never calls any eventual store
}

test "A retry returns the stored result and charges nothing" {
  "Checkout" has scenario "Replay"
  "Checkout" scenario "Replay" calls any strong store
  "Checkout" scenario "Replay" never calls gateway or ledger
  "Checkout" scenario "Replay" responds 2xx
}

test "Money is booked only after the gateway approves" {
  "Checkout" calls gateway before ledger
  "Checkout" scenario "Charged" writes ledger before responding
  "Checkout" scenario "Charged" responds 201
}

test "The payment is marked succeeded only once the money is booked" {
  "Checkout" scenario "Charged" calls any strong store after ledger
  "Retry charge" calls any strong store after ledger
}

test "A failing gateway leaves the payment pending, not lost" {
  "Checkout" handles failure of gateway
  "Checkout" scenario "Gateway down" responds 202
  "Checkout" scenario "Gateway down" calls any queue
  "Checkout" scenario "Gateway down" never waits for ledger
}

test "Pending charges are retried from a queue with the same key" {
  "Retry charge" starts at any queue
  "Retry charge" calls any strong store before gateway
  "Retry charge" calls gateway before ledger
  "Retry charge" writes ledger before responding
}

test "Every charge sends the idempotency key" {
  "Checkout" scenario "Charged" sends header Idempotency-Key to gateway
  "Checkout" scenario "Gateway down" sends header Idempotency-Key to gateway
  "Retry charge" sends header Idempotency-Key to gateway
}
`,"../practice/problems/payments/solution.proschi":`import "problem.proschi"

lb      "Load Balancer"   [AWS Load Balancer] x2 @platform
api     "Payments API"    [REST API]          x3 @payments "Records payments, calls the gateway, answers retries"
intents "Payment Intents" [PostgreSQL]        x2 @payments "One row per idempotency key: status and the stored response"
retries "Retry Queue"     [AWS SQS]           x2 @payments "Pending charges to retry with the same key"
worker  "Retry Worker"    [AWS ECS]           x2 @payments "Retries pending charges and books them"

shopper -> lb
lb      -> api     : HTTPS
api     -> intents : SQL
api     -> gateway : charge
api     -> ledger  : book
api     -> retries : enqueue
retries -> worker  : deliver
worker  -> gateway : charge
worker  -> ledger  : book
worker  -> intents : SQL

entity PaymentIntent in intents "One checkout attempt, keyed by the client's idempotency key" {
  idempotencyKey string key
  orderId        string index
  amount         int
  currency       string
  status         string
  response       json   optional
  createdAt      time
}

decision "Insert the intent before calling the gateway" {
  because "A crash between the charge and the write would otherwise leave money taken with no trace; with the row first, every charge has a record to reconcile or retry"
  rejected "Charge first, then write" "A timeout after the gateway approved loses the payment, and the client's retry charges again"
}
decision "Idempotency keys under a unique constraint in PostgreSQL" {
  because "INSERT … ON CONFLICT is atomic, strongly consistent and durable: two concurrent retries cannot both win, the key survives a failover, and every attempt (a replay too) is a real write"
  rejected "Redis SETNX" "Eventually consistent and not durable: a failover forgets keys, and the next retry charges again"
  rejected "SELECT the key, then INSERT" "Two retries arriving together both see no row and both charge; and a replay that only reads stores nothing"
}
decision "Mark the payment succeeded after booking the ledger" {
  because "A crash between the charge and the booking leaves the payment pending, so a retry books it; the ledger dedupes on the payment id. Marking it first would hide a charge that was never booked"
  rejected "Write status and ledger entries before charging" "Books money the gateway may decline"
}
decision "Pass the same idempotency key to the gateway" because "If our call timed out after the gateway charged, the background retry returns the first charge instead of a second one"
decision "Answer 202 and retry from a queue when the gateway fails" {
  because "The charge may or may not have happened; the payment stays pending and a worker retries it, so checkout stays up when the gateway does not"
  rejected "Retry the gateway inline before answering" "The shopper waits for a second timeout, and checkout is only as available as the gateway"
  rejected "Return 502 and let the client retry" "The shopper sees an error for a payment that may have gone through"
}
decision "One PostgreSQL primary is enough" because "Checkout writes about 2k rows a second (insert, then update) against 5k a primary takes; the replica is for failover"

usecase "Checkout" "Charge the shopper's card for an order, exactly once" {
  shopper -> lb      : POST /payments json {"orderId": "o-1042", "amount": 4999, "currency": "EUR", "idempotencyKey": "chk_7f3a"}
  lb      -> api     : POST /payments
  api     -> intents : INSERT intent ON CONFLICT (idempotencyKey) DO NOTHING RETURNING *

  alt "Charged" when "the key is new and the gateway approves" {
    intents --> api     : inserted, status pending
    api      -> gateway : POST /charges header Idempotency-Key
    gateway --> api     : 201 approved
    api      -> ledger  : APPEND debit and credit entries for pay_81
    ledger  --> api     : ok
    api      -> intents : UPDATE status succeeded, store response
    intents --> api     : ok
    api     --> lb      : 201 {"paymentId": "pay_81", "status": "succeeded"}
    lb      --> shopper : 201 {"paymentId": "pay_81", "status": "succeeded"}
  } alt "Replay" when "the key was seen before" {
    intents --> api     : conflict, stored response
    api     --> lb      : 201 {"paymentId": "pay_81", "status": "succeeded"}
    lb      --> shopper : 201 {"paymentId": "pay_81", "status": "succeeded"}
  } alt "Gateway down" when "the gateway times out or fails" {
    intents --> api     : inserted, status pending
    api      -x gateway : POST /charges header Idempotency-Key
    api      -> retries : ENQUEUE RetryCharge {"idempotencyKey": "chk_7f3a"}
    retries --> api     : ok
    api     --> lb      : 202 {"paymentId": "pay_81", "status": "pending"}
    lb      --> shopper : 202 {"paymentId": "pay_81", "status": "pending"}
  }
}

usecase "Retry charge" "The queue hands a worker one pending charge; it is acknowledged once booked" {
  retries  -> worker  : RetryCharge {"idempotencyKey": "chk_7f3a"}
  worker   -> intents : SELECT intent FOR UPDATE
  intents --> worker  : status pending
  worker   -> gateway : POST /charges header Idempotency-Key
  gateway --> worker  : 201 approved
  worker   -> ledger  : APPEND debit and credit entries for pay_81
  ledger  --> worker  : ok
  worker   -> intents : UPDATE status succeeded, store response
  intents --> worker  : ok
  worker  --> retries : ack
}
`,"../practice/problems/push-gateway/given.proschi":`title "Push Gateway" "Pushes messages from backend services to millions of connected devices"

device  "Device"           [Actor]    "A TV, phone, game console or browser running the Netflix app"
senders "Backend Services" [REST API] x4 @backend "Recommendations, notifications and the like; they push messages to a customer's devices"

traffic {
  "Connect" 5.5k rps
  "Send"    20k rps
  "Deliver" 20k rps mix "Online" 60%, "Offline" 38%, "Stale route" 2%
}

requirements {
  p99 "Connect" < 60ms
  p99 "Send" < 30ms
  p99 "Deliver" scenario "Online" < 100ms
  availability "Connect" >= 99.9%
  availability "Send" >= 99.99%
  durable "Send"
  survive any node failure
  cost <= 5000 usd/month
}

test "Senders hand messages to Kafka and never call push servers" {
  "Send" starts at senders
  "Send" writes any queue before responding
  "Send" never waits for push or registry
  no path from senders to push
}

test "A connection registers its push server in the registry" {
  "Connect" starts at device
  "Connect" writes registry before responding
  "Connect" responds 101
  no path from device to registry
}

test "Messages go to the one push server that holds the connection" {
  "Deliver" starts at any queue
  "Deliver" calls registry before push
  "Deliver" scenario "Online" calls device
  "Deliver" scenario "Offline" never calls push
  in "Deliver" push calls device
}

test "A stale registry entry drops the message instead of failing" {
  "Deliver" handles failure of push
}
`,"../practice/problems/push-gateway/solution.proschi":`import "problem.proschi"

lb         "Load Balancer"     [AWS Load Balancer] x2 @edge "Layer 4, with a long idle timeout for persistent connections"
push       "Zuul Push Servers" [Java]              x14 @edge "Netty servers holding the WebSocket and SSE connections; each knows its own connections in memory"
registry   "Push Registry"     [Redis]             x3 @edge "Dynomite over Redis: customer id to push server, with a TTL"
kafka      "Push Broker"       [Kafka]             x3 @edge "Messages from every sender, partitioned by customer"
processors "Message Processor" [Java]              x16 @edge "Look the customer up in the registry and hand the message to that push server"

device     -> lb         : WebSocket / SSE
lb         -> push       : TCP
push       -> registry   : RESP
push       -> device     : push frames
senders    -> kafka      : push library
kafka      -> processors : consume
processors -> registry   : RESP
processors -> push       : deliver

entity Registration in registry "Where a customer's device is connected; expires unless the connection renews it" {
  customerId  string key
  server      string
  connectedAt time
}

decision "Put Kafka between the senders and the push servers" {
  because "Many backend services push messages; with a queue in between they make one call to the push library, never need to know which server holds a connection, and never wait for delivery"
  rejected "Senders call push servers" "Every sender would need the registry and would wait for delivery, and a burst of messages would land on the push servers at once"
}
decision "Look up the connection, do not broadcast" {
  because "A message goes to the one server that holds the connection; sending it to every push server multiplies their load by the size of the fleet"
  rejected "Ask every push server" "Fourteen deliveries for each message, thirteen of them wasted"
}
decision "A Redis-based registry (Dynomite)" {
  because "Every connection writes it and every message reads it: it needs low latency, record expiry, sharding and replication"
  rejected "A relational database" "5.5k registrations a second exceed one primary, and rows do not expire"
  rejected "DynamoDB or Cassandra" "Would work, but costs over three times as much as Redis for this load"
}
decision "Drop messages for devices that are not connected" because "Push is best effort: a device that is offline fetches fresh data when it next connects"
decision "Records expire after 30 minutes" because "Clients reconnect at least every half hour (with random dither), so a record nobody renewed belongs to a dead connection"

usecase "Connect" "A device opens its push connection" {
  device    -> lb       : GET /push (Upgrade: websocket)
  lb        -> push     : GET /push (Upgrade: websocket)
  push      -> registry : SET conn:cust-81 push-i-0a1b EX 1800
  registry --> push     : OK
  push     --> lb       : 101 Switching Protocols
  lb       --> device   : 101 Switching Protocols
}

usecase "Send" "A backend service pushes a message to a customer" {
  senders -> kafka   : PRODUCE push-messages {"customer": "cust-81", "type": "new-recommendations"}
  kafka  --> senders : ack
}

usecase "Deliver" "A message processor delivers a queued message" {
  kafka      -> processors : PushMessage cust-81
  processors -> registry   : GET conn:cust-81

  alt "Online" when "the customer has a connection open" {
    registry  --> processors : push-i-0a1b
    processors -> push       : deliver to cust-81
    push       -> device     : message frame
    push      --> processors : delivered
  } alt "Offline" when "no device of the customer is connected" {
    registry --> processors : nil
  } alt "Stale route" when "the push server in the record went away with its connections" {
    registry  --> processors : push-i-0a1b
    processors -x push       : deliver to cust-81
  }
  processors --> kafka : commit offset
}
`,"../practice/problems/rate-limiter/given.proschi":`title "Rate Limiter" "Rejects clients over 100 requests per minute before they reach the Orders API"

client "Client"     [Actor]
orders "Orders API" [REST API] x5 @orders "The service being protected"

traffic {
  "Call API" 5k rps mix "Allowed" 95%, "Limited" 5%
}

requirements {
  p99 "Call API" < 150ms
  availability "Call API" >= 99.9%
  survive any node failure
  cost <= 3000 usd/month
}

test "Limits are checked before the Orders API" {
  "Call API" has scenario "Allowed"
  "Call API" has scenario "Limited"
  "Call API" calls any cache before orders
  "Call API" scenario "Allowed" calls orders with GET /orders
}

test "Rejected calls never reach the Orders API" {
  "Call API" scenario "Limited" never calls orders
  "Call API" scenario "Limited" responds 429
  no path from client to orders
}

test "Every call is counted before it is let through" {
  "Call API" writes any cache before responding
  "Call API" every scenario calls any cache
}
`,"../practice/problems/rate-limiter/solution.proschi":`import "problem.proschi"

gateway  "API Gateway"  [AWS API Gateway] x2 @platform "Entry point; asks the limiter about every call"
limiter  "Rate Limiter" [REST API]        x5 @platform "Fixed-window counters per client"
counters "Counters"     [Redis]           x2 @platform "One counter per client and minute, expiring after 60 s"

client  -> gateway
gateway -> limiter  : check
limiter -> counters : INCR / EXPIRE
gateway -> orders   : HTTP

entity Counter in counters "Requests of one client in the current minute" {
  key    string key
  count  int
  expire time
}

decision "Shared counters in Redis" {
  because "Every limiter replica must see the same count, and INCR is atomic and takes ~1 ms"
  rejected "In-memory counters per replica" "A client spread over 5 replicas could make 5x its limit"
}
decision "Fixed one-minute windows" because "Simplest correct answer for 100 requests per minute; bursts at window edges are acceptable"

usecase "Call API" "A client calls the protected API" {
  client    -> gateway  : GET /orders
  gateway   -> limiter  : POST /checks {"client": "client-42"}
  limiter   -> counters : INCR rate:client-42
  counters --> limiter  : 37

  alt "Allowed" when "the client made at most 100 calls this minute" {
    limiter --> gateway : 200 allow
    gateway  -> orders  : GET /orders
    orders  --> gateway : 200 {"orders": []}
    gateway --> client  : 200 {"orders": []}
  } alt "Limited" when "the client is over its limit" {
    limiter --> gateway : 429
    gateway --> client  : 429 {"error": "rate_limited"}
  }
}
`,"../practice/problems/read-replicas/given.proschi":`title "Read Replicas" "Scales a read-heavy MySQL database with a pool of replicas behind ProxySQL"

app     "Shopify App"   [Actor]   "Shopify's application servers: the client of this problem"
proxy   "ProxySQL"      [Service] x3 @data "Routes each query to a MySQL server; the app never sees the topology"
primary "MySQL Primary" [MySQL]   x2 @data "Takes every write; a standby replica is ready to take over"

capacity {
  proxy 50k rps latency 1ms cost 100 usd/month
}

traffic {
  "Read catalog" 60k rps
  "Place order"  3k rps
  "Check order"  2k rps
}

requirements {
  p99 "Read catalog" < 40ms
  p99 "Place order" < 80ms
  p99 "Check order" < 80ms
  availability >= 99.95%
  durable "Place order"
  survive any node failure
  cost <= 3400 usd/month
}

test "Queries go through ProxySQL" {
  "Read catalog" starts at app
  "Place order" starts at app
  "Check order" starts at app
  "Read catalog" calls proxy before any database
  "Place order" calls proxy before any database
  "Check order" calls proxy before any database
  no path from app to any database
}

test "Catalog reads go to the replicas" {
  "Read catalog" every scenario uses SELECT on any database
  "Read catalog" never calls primary
}

test "Writes and time-sensitive reads go to the primary" {
  "Place order" uses INSERT on primary before responding
  "Check order" every scenario uses SELECT on primary
}
`,"../practice/problems/read-replicas/solution.proschi":`import "problem.proschi"

replicas "MySQL Replicas" [MySQL] x5 @data "Read-only copies of the primary, kept up to date by asynchronous replication"

app     -> proxy    : MySQL protocol
proxy   -> primary  : writes and time-sensitive reads
proxy   -> replicas : reads that tolerate lag
primary -> replicas : binlog replication

entity Product in primary "Written on the primary, read from the replicas" {
  id      uuid key
  shop_id uuid index
  title   string
  price   int
}
entity Order in primary "Written at checkout; read back from the primary right after" {
  id         uuid key
  shop_id    uuid index
  total      int
  status     string
  created_at time
}

decision "Read replicas for the catalog" {
  because "60k reads a second against 3k writes: the writes fit on one primary at 60%, so only read capacity is missing, and a replica adds a full server's worth of it without any change to the data model"
  rejected "Send every read to the primary" "A primary and its standby serve about 40k reads a second; the catalog alone needs 60k"
  rejected "Shard the primary" "Four primaries when the writes need one, each with its own standby, and every query must now name its shard"
}
decision "Five replicas" {
  because "60k reads at 20k per replica need three at full load; four run at 75%, and five keep the pool at 75% after losing one"
  rejected "Four replicas" "Losing one leaves three at 100%: the pool saturates during the very failure it should absorb"
  rejected "Six or more" "More headroom than a single failure needs, and over the budget"
}
decision "Fresh reads go to the primary" {
  because "Replicas apply the primary's changes asynchronously and can be seconds behind; the order status page opened right after checkout must find the order"
  rejected "Read the order from a replica" "If the replica has not applied the INSERT yet, the shopper is told the order does not exist"
}
decision "Route in ProxySQL" because "The app sends every query to the proxy, which picks a server from a group of interchangeable ones; adding or removing a replica changes the proxy's configuration, not the application"

usecase "Read catalog" "A storefront page reads products; a few seconds of lag is fine" {
  app       -> proxy    : SELECT products WHERE shop_id = $1
  proxy     -> replicas : SELECT products WHERE shop_id = $1
  replicas --> proxy    : 40 rows
  proxy    --> app      : 40 rows
}

usecase "Place order" "Checkout writes the order to the primary" {
  app      -> proxy   : INSERT order
  proxy    -> primary : INSERT order
  primary --> proxy   : OK
  proxy   --> app     : OK
}

usecase "Check order" "The order status page must show the order just placed" {
  app      -> proxy   : SELECT order WHERE id = $1
  proxy    -> primary : SELECT order WHERE id = $1
  primary --> proxy   : 1 row
  proxy   --> app     : 1 row
}
`,"../practice/problems/recommendations/given.proschi":`title "Explore Recommendations" "Ranks a personalized page of posts out of millions in a fraction of a second, spending the expensive model only on the few candidates that survive"

user      "Instagram User"    [Mobile App]     "Opens the Explore tab"
warehouse "Feature Warehouse" [Data Warehouse] x2 @offline "Logged interactions and the features and embeddings computed from them, hours old"
pipeline  "Offline Pipeline"  [Worker]         x2 @offline "Recomputes account embeddings and per-post features from the warehouse in batches"

capacity {
  light  100k rps latency 5ms cost 200 usd/month
  medium 25k rps latency 10ms cost 300 usd/month
  heavy  5k rps latency 40ms cost 600 usd/month
}

traffic {
  "Load Explore"     1k rps
  "Refresh features" 50 rps
}

requirements {
  p99 "Load Explore" < 300ms
  availability "Load Explore" >= 99.95%
  survive any node failure
  cost <= 20000 usd/month
}

test "Retrieval first, then ranking from the cheapest model to the heaviest" {
  "Load Explore" starts at user
  "Load Explore" calls retrieval before light
  "Load Explore" calls light before medium
  "Load Explore" calls medium before heavy
}

test "Features are precomputed and read from an online store" {
  "Load Explore" never calls warehouse
  "Load Explore" calls features before light
  "Refresh features" starts at pipeline
  "Refresh features" uses SELECT on warehouse before features
  "Refresh features" uses SELECT on warehouse before embeddings
}

test "Users reach only the Explore API" {
  no path from user to retrieval or embeddings or features or light or medium or heavy or warehouse
}
`,"../practice/problems/recommendations/solution.proschi":`import "problem.proschi"

explore    "Explore API"         [gRPC]          x3 @serving "Runs the funnel for one request: candidates, features, three ranking passes"
retrieval  "Candidate Retrieval" [Service]       x3 @serving "Finds the user's seed accounts, their nearest neighbours, and samples 500 eligible posts"
embeddings "Account Embeddings"  [Search Engine] x2 @serving "Nearest-neighbour index over account embeddings, rebuilt offline"
features   "Feature Store"       [Redis]         x2 @serving "Precomputed per-post and per-user features, read in one batch per request"
light      "First-pass Ranker"   [gRPC]          x8 @ranking "Distilled model with few features: 500 candidates down to 150"
medium     "Second-pass Ranker"  [gRPC]          x10 @ranking "Lightweight neural network with dense features: 150 down to 50"
heavy      "Final Ranker"        [gRPC]          x15 @ranking "Deep multi-task network with dense and sparse features: 50 down to 25"

user      -> explore    : HTTPS
explore   -> retrieval  : gRPC
retrieval -> embeddings : KNN query
explore   -> features   : MGET
explore   -> light      : gRPC
explore   -> medium     : gRPC
explore   -> heavy      : gRPC
pipeline  -> warehouse  : SQL
pipeline  -> features   : bulk load
pipeline  -> embeddings : bulk load

entity AccountEmbedding in embeddings "An account as a vector, so similar accounts are near each other" {
  accountId int key
  vector    json
}

entity PostFeatures in features "What the rankers know about a post and its author, computed offline" {
  mediaId    int key
  authorId   int
  dense      json
  sparse     json
  computedAt time
}

decision "A funnel of ranking passes" {
  because "Each pass is cheaper per item than the next and passes on only its best: 500 items cost the distilled model 500 scores, while the deep model scores only 50, so the expensive model's load is a tenth of what scoring every candidate would cost"
  rejected "Score every candidate with the best model" "500 items per request at 5k items a second per machine needs about 140 machines, far over the budget"
  rejected "One model of medium cost for everything" "Cheaper, but it ranks the final page with less information than the deep model"
}
decision "Features precomputed, read from an online store" {
  because "Features come from hours of logged interactions; the offline pipeline computes them in batches and loads them into Redis, so a request reads them in about a millisecond"
  rejected "Compute or read features from the warehouse per request" "A warehouse query takes about half a second and serves a few hundred a second, more than the whole latency budget"
}
decision "Retrieval narrows millions of posts to 500 with an index" because "A nearest-neighbour lookup on account embeddings finds similar accounts without scoring any post; their posts, filtered for eligibility, become the candidates"
decision "One pool per model, sized by its own cost" because "The three models differ 20x in cost per item and see different numbers of items, so each pool is sized from items per request times requests, at about 60 to 70% busy"

usecase "Load Explore" "A user opens Explore and gets 25 ranked posts" {
  user        -> explore    : GET /explore
  explore     -> retrieval  : GET candidates for the user
  retrieval   -> embeddings : KNN accounts near the user's seed accounts
  embeddings --> retrieval  : similar accounts
  retrieval  --> explore    : 500 eligible posts from those accounts
  explore     -> features   : MGET features of 500 posts and of the user
  features   --> explore    : features
  explore     -> light      : x500 SCORE with the distilled model
  light      --> explore    : best 150
  explore     -> medium     : x150 SCORE with the lightweight network
  medium     --> explore    : best 50
  explore     -> heavy      : x50 SCORE with the deep network
  heavy      --> explore    : best 25, ordered by expected value
  explore    --> user       : 200 page of 25 posts
}

usecase "Refresh features" "The offline pipeline loads fresh features and embeddings in batches" {
  pipeline    -> warehouse  : SELECT a batch of recent interactions
  warehouse  --> pipeline   : rows
  pipeline    -> features   : MSET features of a batch of posts
  pipeline    -> embeddings : UPSERT a batch of account embeddings
  embeddings --> pipeline   : ok
}
`,"../practice/problems/ride-matching/given.proschi":`title "Ride Matching" "Matches riders with the nearest free driver from a live map of driver locations"

rider  "Rider"  [Actor]
driver "Driver" [Actor]

traffic {
  "Update location" 100k rps
  "Request ride"    2k rps mix "Matched" 95%, "No driver nearby" 5%
}

requirements {
  p99 "Update location" < 50ms
  p99 "Request ride" < 300ms
  availability "Request ride" >= 99.9%
  durable "Request ride"
  survive any node failure
  cost <= 10000 usd/month
}

test "Location updates are writes to the live map, never the database" {
  "Update location" starts at driver
  "Update location" writes any cache before responding
  "Update location" never calls any database
}

test "Matching searches the live map first" {
  "Request ride" every scenario calls any cache
  "Request ride" calls any cache before any database
  "Request ride" scenario "No driver nearby" never calls any database
  "Request ride" scenario "No driver nearby" responds 404
}

test "Trips are stored strongly before the rider hears back" {
  "Request ride" scenario "Matched" writes any database before responding
  "Request ride" scenario "Matched" writes any strong store before responding
  "Request ride" scenario "Matched" responds 201
}

test "The driver's offer never holds up the rider" {
  "Request ride" scenario "Matched" calls any queue
  "Request ride" never waits for any queue
}
`,"../practice/problems/ride-matching/solution.proschi":`import "problem.proschi"

lb      "Load Balancer"    [AWS Load Balancer] x3
gateway "Driver Gateway"   [WebSocket]         x75 @dispatch "Keeps a connection to every online driver; takes location updates, pushes offers"
geo     "Live Map"         [Redis]             x3 @dispatch "Latest position of every online driver in a geo index"
match   "Matching Service" [REST API]          x3 @dispatch "Finds the nearest free driver and creates the trip"
trips   "Trips DB"         [PostgreSQL]        x2 @dispatch "Every trip: rider, driver, pickup, status"
offers  "Ride Offers"      [Kafka]             x2 @dispatch "Ride offers on their way to drivers"

driver  -> lb      : WebSocket
rider   -> lb      : HTTPS
lb      -> gateway : WebSocket
lb      -> match   : HTTP
gateway -> geo     : GEOADD
match   -> geo     : GEOSEARCH
match   -> trips   : SQL
match   -> offers  : produce
offers  -> gateway : consume
gateway -> driver  : push

entity DriverPosition in geo "Where an online driver is now; expires 30 s after the last update" {
  driverId string key
  lat      float
  lng      float
  heading  int
}

entity Trip in trips "One ride from request to drop-off" {
  id        uuid key
  riderId   uuid index
  driverId  uuid index
  pickup    json
  status    string
  createdAt time
}

decision "Driver locations live in Redis, not the database" {
  because "100k updates per second of which only the latest matters: GEOADD overwrites in ~1 ms, and GEOSEARCH answers 'nearest within 3 km' from the same index"
  rejected "UPDATE a drivers table" "Every write goes to one PostgreSQL primary (5k writes per second); read replicas do not help, and 20+ shards with a replica each cost over $16k a month for positions nobody needs to keep"
}
decision "Three Live Map nodes" {
  because "One node takes 100k operations per second; with three, the two left after a failure still carry the ~102k rps"
  rejected "Two nodes" "Losing one leaves a single node saturated, and matching stops"
}
decision "The trip row is the driver's lock" {
  because "A unique index on the driver's active trip makes two riders racing for one driver fail cleanly in a strongly consistent database"
  rejected "Trips in DynamoDB" "Eventually consistent reads could show a driver as free after another rider got them"
}

usecase "Update location" "A driver's app reports where it is" {
  driver   -> lb      : MESSAGE location {"lat": 52.52, "lng": 13.40, "heading": 90}
  lb       -> gateway : location
  gateway  -> geo     : GEOADD drivers 13.40 52.52 d7
  geo     --> gateway : 1
  gateway --> lb      : ack
  lb      --> driver  : ack
}

usecase "Request ride" "Match a rider with the nearest free driver" {
  rider -> lb    : POST /rides json {"pickup": {"lat": 52.52, "lng": 13.41}}
  lb    -> match : POST /rides
  match -> geo   : GEOSEARCH drivers 3 km ASC

  alt "Matched" when "a free driver is within 3 km" {
    geo     --> match   : [d7, d12]
    match    -> trips   : INSERT Trip driver=d7
    trips   --> match   : ok
    match   ->> offers  : PUBLISH RideOffered d7
    offers  ->> gateway : RideOffered d7
    gateway ->> driver  : ride offer
    match   --> lb      : 201 {"tripId": "t91", "driverId": "d7", "etaMinutes": 4}
    lb      --> rider   : 201 {"tripId": "t91", "driverId": "d7", "etaMinutes": 4}
  } alt "No driver nearby" when "nobody is free within 3 km" {
    geo   --> match : []
    match --> lb    : 404 {"error": "no_driver_nearby"}
    lb    --> rider : 404 {"error": "no_driver_nearby"}
  }
}
`,"../practice/problems/search-autocomplete/given.proschi":`title "Search Autocomplete" "Suggests completions while the user types, from an index rebuilt from past queries"

user      "User"           [Actor]
search    "Search Cluster" [Elasticsearch]   x3 @search "Full-text search over the catalogue, sized for searches"
scheduler "Scheduler"      [AWS EventBridge] @search "Starts an index rebuild every 15 minutes"

traffic {
  "Suggest" 100k rps mix "Edge hit" 80%, "Edge miss" 20%
  "Search"  2k rps
}

requirements {
  p99 "Suggest" < 50ms
  p99 "Search" < 300ms
  availability "Suggest" >= 99.95%
  survive any node failure
  cost <= 5500 usd/month
}

test "Suggestions never touch the search cluster" {
  "Suggest" never calls search
  "Suggest" never calls any database
}

test "Suggestions are served by the CDN, then the cache" {
  "Suggest" has scenario "Edge hit"
  "Suggest" has scenario "Edge miss"
  "Suggest" starts at user
  in "Suggest" user calls any cdn
  "Suggest" calls any cdn with GET /suggest
  "Suggest" calls any cdn before any cache
  "Suggest" scenario "Edge hit" never calls any service
  "Suggest" scenario "Edge miss" calls any cache
}

test "Searches feed the query log without waiting for it" {
  "Search" calls search
  "Search" calls any queue
  "Search" never waits for any queue
  "Search" responds 200
}

test "The index is rebuilt offline from the query log" {
  "Rebuild index" starts at scheduler
  "Rebuild index" calls any queue before any cache
  "Rebuild index" never calls search
}
`,"../practice/problems/search-autocomplete/solution.proschi":`import "problem.proschi"

cdn      "CDN"              [AWS CloudFront]    x3 @search "Caches the suggestions of popular prefixes for 5 minutes"
lb       "Load Balancer"    [AWS Load Balancer] x2
suggest  "Suggest Service"  [REST API]          x20 @search "Looks up the top ten completions of a prefix"
topk     "Suggestion Index" [Redis]             x2 @search "Top ten completions per prefix, replaced by every rebuild"
api      "Search API"       [REST API]          x3 @search "Runs searches and logs every query"
querylog "Query Log"        [Kafka]             x2 @search "Every search query, kept for 7 days"
builder  "Index Builder"    [AWS Fargate]       x2 @search "Counts queries per prefix and writes the new top ten"

user      -> cdn      : HTTPS
user      -> lb       : HTTPS
cdn       -> lb       : origin
lb        -> suggest  : HTTP
lb        -> api      : HTTP
suggest   -> topk     : GET
api       -> search   : query
api       -> querylog : produce
scheduler -> builder  : RebuildIndex
builder   -> querylog : consume
builder   -> topk     : SET

entity Suggestions in topk "The ten most searched completions of one prefix" {
  prefix      string key
  completions json
  builtAt     time
}

entity Query in querylog "One submitted search" {
  text     string
  userId   uuid optional
  searched time
}

decision "Precompute the top ten per prefix" {
  because "A Redis GET takes ~1 ms; a prefix query on Elasticsearch takes ~15 ms and the cluster handles 9k rps, a tenth of the keystrokes"
  rejected "Prefix queries on the search cluster" "Would need 40+ Elasticsearch nodes and still miss the p99"
}
decision "Cache popular prefixes at the CDN" {
  because "80% of keystrokes hit a few thousand popular prefixes; serving them at the edge cuts the Suggest Service from ~80 to 20 replicas"
  rejected "No edge cache" "Every keystroke reaches your servers; the budget does not allow it"
}
decision "Rebuild every 15 minutes from the query log" because "Rankings change slowly; a batch over the log keeps all the counting off the request path"

usecase "Suggest" "Top ten completions of what the user has typed so far" {
  user -> cdn : GET /suggest?q=ipho

  alt "Edge hit" when "the prefix was asked for in the last 5 minutes" {
    cdn --> user : 200 ["iphone 15", "iphone case", "iphone charger"]
  } alt "Edge miss" when "the CDN has no fresh copy" {
    cdn      -> lb      : GET /suggest?q=ipho
    lb       -> suggest : GET /suggest?q=ipho
    suggest  -> topk    : GET top10:ipho
    topk    --> suggest : ["iphone 15", "iphone case", "iphone charger"]
    suggest --> lb      : 200 Cache-Control max-age=300
    lb      --> cdn     : 200
    cdn     --> user    : 200 ["iphone 15", "iphone case", "iphone charger"]
  }
}

usecase "Search" "Run a submitted query and log it" {
  user    -> lb       : GET /search?q=iphone+case
  lb      -> api      : GET /search?q=iphone+case
  api     -> search   : _search match "iphone case"
  search --> api      : hits
  api    ->> querylog : PUBLISH Query "iphone case"
  api    --> lb       : 200 {"results": []}
  lb     --> user     : 200 {"results": []}
}

usecase "Rebuild index" "Recompute the top ten of every prefix from recent queries" {
  scheduler ->> builder  : RebuildIndex
  builder    -> querylog : read the last 7 days
  querylog  --> builder  : queries
  builder    -> topk     : SET top10:{prefix} for changed prefixes
  topk      --> builder  : OK
}
`,"../practice/problems/search-indexing/given.proschi":`title "Search Indexing" "Keeps a store and menu search index fresh within seconds without slowing down a single query"

merchant "Merchant"         [Actor]      "Merchants and operators editing stores, menus and items"
diner    "Diner"            [Actor]      "Searches for stores and dishes in the app"
db       "Stores and Menus" [PostgreSQL] x2 @source "The source of truth for stores, menus and items"
loader   "ETL Loader"       [Worker]     x2 @source "Streams the nightly ETL's rows (scores, tags) in throttled batches"

traffic {
  "Search"       10k rps
  "Edit menu"    2k rps
  "Index change" 2k rps  mix "Buffered" 99%, "Flush" 1%
  "Backfill"     10k rps mix "Buffered" 99%, "Flush" 1%
}

requirements {
  p99 "Search" < 120ms
  p99 "Edit menu" < 150ms
  availability "Search" >= 99.95%
  availability "Edit menu" >= 99.9%
  durable "Edit menu"
  survive any node failure
  cost <= 8000 usd/month
}

test "Searches never touch the source of truth" {
  "Search" starts at diner
  "Search" calls any search
  "Search" never calls db
  no path from any client to db
}

test "An edit is saved, then indexed in the background" {
  "Edit menu" starts at merchant
  "Edit menu" writes db before responding
  "Edit menu" uses PUBLISH on any broker
  "Edit menu" never calls any search
}

test "Every change reaches the index through the stream" {
  "Index change" starts at any broker
  "Index change" uses SELECT on db before any search
  "Backfill" starts at loader
  "Backfill" calls any broker before any search
  "Backfill" never calls db
}

test "Documents are written to the index in bulk" {
  "Index change" scenario "Buffered" never calls any search
  "Index change" scenario "Flush" calls any search
  "Backfill" scenario "Buffered" never calls any search
  "Backfill" scenario "Flush" calls any search
}

test "Every shard of the index has a replica" {
  any search has replicas >= 2
}
`,"../practice/problems/search-indexing/solution.proschi":`import "problem.proschi"

menuapi   "Menu API"       [REST API]      x3 @write "Saves merchant edits and publishes a change event for each"
changes   "Change Events"  [Kafka]         x3 @write "Store and menu changes by id, and the ETL's rows: the only way into the index"
indexer   "Indexer"        [Worker]        x10 @write "Flink jobs: assemble the full document, buffer it, flush bulk requests"
search    "Search Cluster" [Elasticsearch] x3 @read "The store and menu index: 3 shards, each with a primary and 2 replicas"
searchapi "Search API"     [REST API]      x8 @read "Answers search queries from the index only"

capacity {
  search shards 3
}

merchant  -> menuapi   : HTTPS
menuapi   -> db        : SQL
menuapi   -> changes   : produce
changes   -> indexer   : consume
indexer   -> db        : SQL, read-only
indexer   -> search    : _bulk
loader    -> changes   : produce
diner     -> searchapi : HTTPS
searchapi -> search    : _search

entity Store in db "A store with its menu and items, owned by the merchant" {
  storeId int key
  name    string
  cuisine string
  hours   json
  menu    json
}

entity StoreDocument in search "One store flattened for search: names, dishes, tags and ranking scores" {
  storeId int key
  name    string
  dishes  json
  tags    json
  score   float
}

entity ChangeEvent in changes "A change to one store, by id only" {
  storeId   int key
  kind      string
  changedAt time
}

decision "Separate the read path from the write path" {
  because "Diners only ever query the search cluster, and merchants only ever write the database; the stream between them is the only link, so a burst of edits or a backfill never queues in front of a query"
  rejected "Search the database directly" "Text search over stores and menus is not what PostgreSQL is built for, and every query would compete with merchant writes on the source of truth"
}
decision "Index from a change stream, not inside the edit" {
  because "The edit commits to PostgreSQL and publishes an event; indexing happens seconds later, so a slow or busy search cluster never slows a merchant down"
  rejected "Write to Elasticsearch in the edit request" "The edit waits for the index, and an edit that saved but failed to index leaves the two out of step"
  rejected "Rebuild the index with a nightly batch job" "Changes take hours to show, and a full rebuild of every store hammers both the database and the cluster"
}
decision "Events carry ids; the indexer reads the current state" because "An event that only says 'store 812 changed' cannot go stale: the indexer always assembles the latest version, and replaying old events is harmless"
decision "Flush bulk requests" {
  because "One _bulk request with about 100 documents costs the cluster a fraction of 100 single writes, which keeps indexing load far below query load"
  rejected "One index request per change" "12k writes a second would cost almost as much cluster as the queries"
}
decision "3 shards, each with 2 replicas" because "Shards split the index into pieces a node can hold; replicas copy each shard so queries spread over more nodes and losing one node loses no shard"

usecase "Search" "A diner searches for stores and dishes" {
  diner      -> searchapi : GET /search?q=tacos&lat=37.77&lng=-122.42
  searchapi  -> search    : _search match "tacos" near the diner, open now
  search    --> searchapi : top 50 stores
  searchapi --> diner     : 200 results
}

usecase "Edit menu" "A merchant changes a menu item" {
  merchant -> menuapi  : PUT /stores/812/items/5510 {"price": 11.5}
  menuapi  -> db       : UPDATE item 5510 of store 812
  db      --> menuapi  : committed
  menuapi ->> changes  : PUBLISH StoreChanged store 812
  menuapi --> merchant : 200
}

usecase "Index change" "The indexer turns one change event into a fresh search document" {
  changes -> indexer : StoreChanged store 812
  indexer -> db      : SELECT store 812 with its menu and items
  db     --> indexer : current rows

  alt "Buffered" when "the bulk buffer has room" {
    indexer --> changes : document added to the bulk buffer
  } alt "Flush" when "the buffer holds 100 documents or a second has passed" {
    indexer  -> search  : UPSERT 100 documents with one _bulk request
    search  --> indexer : per-document results
    indexer --> changes : commit offsets
  }
}

usecase "Backfill" "The nightly ETL's scores and tags reach the index, throttled" {
  loader   -> changes : PUBLISH ScoreUpdated item 5510
  changes --> loader  : ack
  changes  -> indexer : ScoreUpdated item 5510, with its new score

  alt "Buffered" when "the bulk buffer has room" {
    indexer --> changes : document added to the bulk buffer
  } alt "Flush" when "the buffer holds 100 documents or a second has passed" {
    indexer  -> search  : UPSERT 100 partial documents with one _bulk request
    search  --> indexer : per-document results
    indexer --> changes : commit offsets
  }
}
`,"../practice/problems/shopping-cart/given.proschi":`title "Always-writable Shopping Cart" "A cart that accepts every add, even while parts of the store are down"

shopper "Shopper" [Actor]

traffic {
  "Add to cart" 500 rps
  "View cart"   1k rps mix "One version" 99.94%, "Divergent versions" 0.06%
}

requirements {
  p999 "Add to cart" < 300ms
  p999 "View cart" < 300ms
  availability "Add to cart" >= 99.999%
  durable "Add to cart"
  survive any node failure
  cost <= 3000 usd/month
}

test "Adds go to an eventually consistent store that is always writable" {
  "Add to cart" writes any database before responding
  "Add to cart" never calls any strong store
  "Add to cart" responds 200
}

test "Divergent versions are merged and written back" {
  "View cart" has scenario "Divergent versions"
  "View cart" scenario "Divergent versions" writes any database before responding
}
`,"../practice/problems/shopping-cart/solution.proschi":`import "problem.proschi"

lb    "Load Balancer" [AWS Load Balancer] x2 @platform
cart  "Cart Service"  [REST API]          x3 @cart "Adds items, reads carts and merges divergent versions"
carts "Carts"         [DynamoDB]          x3 @cart "Every cart, replicated to three nodes; any of them takes a write"

shopper -> lb
lb      -> cart  : HTTPS
cart    -> carts : read / write

entity Cart in carts "One shopper's cart; concurrent writes can leave several versions" {
  cartId      string key
  items       json
  vectorClock json
  updatedAt   time
}

decision "Keep carts in a leaderless, eventually consistent store" {
  because "Any replica can take a write, so an add is accepted while a node or a whole replica is down; Dynamo trades consistency for this"
  rejected "PostgreSQL with replicas" "Every write needs the one primary; a failover rejects adds until a replica is promoted"
  rejected "Redis" "An add that lives only in memory is lost when the node restarts"
}
decision "Resolve conflicts on read, in the application" {
  because "Only the cart knows how to merge: the union of the items keeps every add; deleted items can come back, which shoppers tolerate"
  rejected "Last write wins" "Silently drops one of two concurrent adds"
}

usecase "Add to cart" "Put an item in the shopper's cart" {
  shopper -> lb      : PUT /carts/c-77/items json {"sku": "B000123", "qty": 1}
  lb      -> cart    : PUT /carts/c-77/items
  cart    -> carts   : PutItem Cart with vector clock
  carts  --> cart    : ok
  cart   --> lb      : 200 {"items": 3}
  lb     --> shopper : 200 {"items": 3}
}

usecase "View cart" "Show the shopper's cart" {
  shopper -> lb    : GET /carts/c-77
  lb      -> cart  : GET /carts/c-77
  cart    -> carts : GetItem Cart, every version

  alt "One version" when "no concurrent writes happened" {
    carts --> cart : one version
  } alt "Divergent versions" when "two writes raced or a node was partitioned" {
    carts --> cart  : two versions
    cart   -> carts : PutItem merged Cart, union of items
    carts --> cart  : ok
  }
  cart --> lb      : 200 {"items": 3}
  lb   --> shopper : 200 {"items": 3}
}
`,"../practice/problems/snowflake-ids/given.proschi":`title "Snowflake IDs" "Hands out unique, roughly time-ordered 64-bit ids without a central counter"

tweets "Tweet Service" [REST API]  x4 @tweets "Needs a new id for every tweet it creates"
zk     "ZooKeeper"     [ZooKeeper] x3 @platform "The coordination cluster that already exists"

traffic {
  "Get ID"          20k rps
  "Start generator" 1 rpm
}

requirements {
  p99 "Get ID" < 40ms
  availability "Get ID" >= 99.99%
  survive any node failure
  cost <= 4000 usd/month
}

test "An id is made without a round trip to shared storage" {
  "Get ID" starts at tweets
  "Get ID" never calls any database or any cache
}

test "Each generator claims its worker id once, at startup" {
  "Start generator" uses create on zk before responding
  "Get ID" never calls zk
}
`,"../practice/problems/snowflake-ids/solution.proschi":`import "problem.proschi"

idgen "Snowflake" [gRPC] x15 @platform "Makes ids from the clock, its worker id and a sequence"

tweets -> idgen : Thrift
idgen  -> zk    : claim worker id

decision "Make ids from time, worker id and a sequence" {
  because "41 bits of milliseconds, 10 bits of worker id and a 12-bit sequence: unique without asking anyone, and ids made at about the same time sort close together"
  rejected "A ticket table in MySQL" "Every id is a write to one primary: 5k a second at most, and a single point of failure"
  rejected "INCR in Redis" "Still one round trip and one shared counter per id; a failover can hand out an id twice"
  rejected "Random UUIDs" "128 bits, and they do not sort by time"
}
decision "Coordinate only at startup" {
  because "The worker id is the only thing two generators must not share; claimed once in ZooKeeper, every id after that is made in memory"
  rejected "Ask ZooKeeper for every id" "Puts the coordination cluster on the hot path of every tweet"
}
decision "Clients call any generator directly" because "Every generator can answer every request, so no load balancer and no extra hop"

usecase "Get ID" "A service asks for a new id" {
  tweets -> idgen  : GET next id
  idgen --> tweets : 200 {"id": 1541815603606036480}
}

usecase "Start generator" "A generator process starts and claims a worker id" {
  idgen -> zk    : CREATE /snowflake/workers/ ephemeral sequential
  zk   --> idgen : worker id 37
}
`,"../practice/problems/social-graph-cache/given.proschi":`title "Social Graph Cache" "Serves a million social graph reads a second from two cache tiers over MySQL"

# TAO's cache servers answer the graph API: association ranges, and writes that go through the cache.
type TAO extends Cache {
  op read  assoc_range
  op write assoc_add, INVALIDATE
}

web "Web Servers" [Actor] "The PHP web tier; every page reads dozens of objects and associations"
db  "Graph MySQL" [MySQL] x2 @data "Objects and associations, the source of truth: a primary and a replica per shard, sharded by object id"

traffic {
  "Read"  1m rps mix "Follower hit" 96.4%, "Follower miss" 3.6%
  "Write" 2k rps
}

requirements {
  p99 "Read" < 25ms
  p99 "Write" < 60ms
  availability "Read" >= 99.99%
  durable "Write"
  survive any node failure
  cost <= 6000 usd/month
}

test "Reads are answered by the follower tier" {
  "Read" starts at web
  "Read" calls followers before leaders
  "Read" calls leaders before db
  "Read" scenario "Follower hit" never calls leaders or db
  no path from web to leaders or db
}

test "Only the leader tier talks to MySQL" {
  "Write" calls followers before leaders
  "Write" calls leaders before db
  "Write" uses INSERT on db before responding
  no path from followers to db
}

test "The leader updates the other followers after the commit" {
  "Write" uses INVALIDATE on followers after db
  in "Write" leaders calls followers
}
`,"../practice/problems/social-graph-cache/solution.proschi":`import "problem.proschi"

followers "TAO Followers" [TAO] x16 @tao "Answer the web tier; forward misses and writes to the shard's leader"
leaders   "TAO Leaders"   [TAO] x2 @tao "One per shard: the only tier that reads and writes MySQL"

capacity {
  db shards 3
}

web       -> followers : TAO API
followers -> leaders   : forward miss / write
leaders   -> db        : SQL
leaders   -> followers : refill / invalidate

entity Object in db "A node of the graph: a user, a post, a check-in" {
  id      int key
  otype   string
  data    json
  version int
}
entity Association in db "A typed edge, e.g. a user likes a post" {
  id1   int    key
  atype string key
  id2   int    key
  time  time   index
  data  json   optional
}

decision "Two cache tiers: followers in front of a leader per shard" {
  because "Followers absorb the read load and can be added freely; a single leader per shard is the only reader and writer of its MySQL shard, so the database sees each miss once and caches stay consistent with it"
  rejected "One cache tier in front of MySQL" "Every cache server that misses goes to MySQL, and many writers race to fill and invalidate the same keys"
}
decision "Write through the cache, not around it" {
  because "The leader writes MySQL and then its own cache, and the follower that forwarded the write updates itself on the way back, so the writer reads its own write"
  rejected "Look-aside: write MySQL, then delete the cache key" "A concurrent miss can refill the old value after the delete"
}
decision "Invalidate other followers asynchronously" because "The writer does not wait for every follower; they converge within moments, which the social graph tolerates"
decision "Three MySQL shards" because "About 36k reads a second miss the followers and reach MySQL; with 3 shards of a primary and a replica, each shard is 30% busy, 60% with a replica lost"

usecase "Read" "The web tier reads an association list" {
  web -> followers : assoc_range(user 42, LIKES, 0, 50)

  alt "Follower hit" when "the follower has the list" {
    followers --> web : 50 associations
  } alt "Follower miss" when "the follower does not" {
    followers  -> leaders   : assoc_range(user 42, LIKES)
    leaders    -> db        : SELECT FROM assocs WHERE id1 = 42 AND atype = LIKES
    db        --> leaders   : rows
    leaders   --> followers : 50 associations
    followers --> web       : 50 associations
  }
}

usecase "Write" "The web tier adds an association" {
  web        -> followers : assoc_add(user 42, LIKES, post 7)
  followers  -> leaders   : assoc_add(user 42, LIKES, post 7)
  leaders    -> db        : INSERT INTO assocs
  db        --> leaders   : ok
  leaders   --> followers : ok, new version
  followers --> web       : ok
  leaders   ->> followers : x4 INVALIDATE assoc 42 LIKES on the other followers
}
`,"../practice/problems/ticket-booking/given.proschi":`title "Ticket Booking" "Sells each seat exactly once while thousands of fans race for it"

fan      "Fan"              [Actor]
payments "Payment Provider" [Payment Gateway] "External card payments"

capacity {
  payments 5k rps latency 250ms
}

traffic {
  "View seats"      20k rps mix "Cache hit" 97%, "Cache miss" 3%
  "Hold seat"       6k rps  mix "Held" 40%, "Taken" 60%
  "Confirm booking" 500 rps mix "Paid" 90%, "Payment declined" 7%, "Hold expired" 3%
}

requirements {
  p99 "View seats" < 50ms
  p99 "Hold seat" < 130ms
  p99 "Confirm booking" < 1500ms
  durable "Hold seat"
  durable "Confirm booking"
  survive any node failure
  cost <= 4500 usd/month
}

test "Seat maps are served from the cache" {
  "View seats" uses GET on any cache before any database
  "View seats" scenario "Cache hit" never calls any database
}

test "A strong store, not the cache, decides who holds a seat" {
  "Hold seat" every scenario calls any database
  "Hold seat" writes any strong store before responding
  "Hold seat" never calls any eventual store
  "Hold seat" scenario "Taken" responds 409
}

test "Nobody pays without a valid hold" {
  "Confirm booking" calls any strong store before payments
  "Confirm booking" never waits for any eventual store
  "Confirm booking" scenario "Hold expired" never calls payments
  "Confirm booking" scenario "Hold expired" responds 409
}

test "A seat is booked only once it is paid" {
  "Confirm booking" scenario "Paid" calls any strong store after payments
  "Confirm booking" scenario "Paid" writes any strong store before responding
  "Confirm booking" scenario "Paid" responds 201
  "Confirm booking" scenario "Payment declined" responds 402
}
`,"../practice/problems/ticket-booking/solution.proschi":`import "problem.proschi"

lb    "Load Balancer" [AWS Load Balancer] x2 @platform
api   "Booking API"   [REST API]          x20 @tickets "Seat maps, holds and bookings"
cache "Seat Maps"     [Redis]             x2 @tickets "Rendered seat map per event, 2 s TTL"
db    "Seats DB"      [PostgreSQL]        x2 @tickets "Seats, holds and bookings, sharded by seat; the only source of truth"

capacity {
  db shards 2
}

fan -> lb
lb  -> api      : HTTPS
api -> cache    : GET / SET / DEL
api -> db       : SQL
api -> payments : charge

entity Seat in db "One seat of one event; held or booked by at most one fan" {
  eventId     string key
  seatId      string key
  status      string
  holdId      uuid   optional unique
  heldBy      string optional
  holdExpires time   optional index
  bookingId   uuid   optional
  version     int
}

entity Booking in db "A paid seat, on the shard of its seat" {
  bookingId uuid   key
  holdId    uuid   unique
  eventId   string index
  seatId    string
  fanId     string index
  paymentId string unique
  createdAt time
}

decision "Holds are conditional writes in PostgreSQL" {
  because "UPDATE … WHERE status = 'free' OR holdExpires < now() is atomic and strongly consistent: of two fans racing for a seat exactly one row update wins, the other gets 409"
  rejected "Check the seat map cache, then write" "The cache is seconds stale and two fans read 'free' at the same moment; both would get the seat"
  rejected "Redis SET NX with a TTL as the lock" "Fast and expires by itself, but a failover can drop the lock and the seat sells twice"
}
decision "Shard the seats by (eventId, seatId)" {
  because "Every hold attempt is a write: 6.5k writes a second at the peak against 5k a PostgreSQL primary takes. Two shards give 10k, and a hold or a booking touches one seat, so it never spans shards"
  rejected "More read replicas" "Replicas only serve reads; every write still lands on the one primary, which saturates"
  rejected "DynamoDB" "Partitioned and cheap to scale, but its default reads are eventually consistent; the decision must come from a strongly consistent read-and-write"
}
decision "Holds expire by a deadline, not by a cleanup job" {
  because "A hold is valid while holdExpires is in the future; an expired hold is simply overwritten by the next fan, so no sweeper has to run on time"
  rejected "A scheduled job that releases holds" "Seats stay locked whenever the job is late or down"
}
decision "Confirm with a conditional update after the payment" {
  because "The booking is written only if the hold is still this fan's; a payment that raced past the deadline is refunded instead of double-selling the seat"
  rejected "Book first, then charge" "A declined card leaves a booked seat nobody paid for"
}
decision "Seat maps from a short-TTL cache, never invalidated by holds" {
  because "Maps take three quarters of the traffic and may be two seconds stale; the TTL alone keeps them close enough, so the hold path touches only the database"
  rejected "Read seat maps from the database" "20k rps on the database that must serve every hold with low latency"
  rejected "Delete the cached map on every hold" "Puts the cache on the hold path, and a map rebuilt from a replica can still be stale"
}

usecase "View seats" "Load the seat map of an event" {
  fan -> lb    : GET /events/e1/seats
  lb  -> api   : GET /events/e1/seats
  api -> cache : GET seatmap:e1

  alt "Cache hit" when "the map was rendered in the last 2 seconds" {
    cache --> api : seat map
  } alt "Cache miss" when "the map expired" {
    cache --> api   : nil
    api    -> db    : SELECT seats of e1
    db    --> api   : 48,000 rows
    api   ->> cache : SET seatmap:e1 EX 2
  }
  api --> lb  : 200 {"seats": []}
  lb  --> fan : 200 {"seats": []}
}

usecase "Hold seat" "Hold one seat for 10 minutes" {
  fan -> lb  : POST /events/e1/holds json {"seat": "A-12"}
  lb  -> api : POST /events/e1/holds
  api -> db  : UPDATE seat SET held, holdExpires = now() + 10 min WHERE free OR holdExpires < now()

  alt "Held" when "the seat was free or its hold expired" {
    db  --> api : 1 row
    api --> lb  : 201 {"holdId": "h-77", "expiresAt": "10:10:00"}
    lb  --> fan : 201 {"holdId": "h-77", "expiresAt": "10:10:00"}
  } alt "Taken" when "another fan holds or booked it" {
    db  --> api : 0 rows
    api --> lb  : 409 {"error": "seat_taken"}
    lb  --> fan : 409 {"error": "seat_taken"}
  }
}

usecase "Confirm booking" "Pay for a held seat and book it" {
  fan -> lb  : POST /holds/h-77/confirm json {"card": "tok_visa"}
  lb  -> api : POST /holds/h-77/confirm
  api -> db  : SELECT hold h-77 WHERE heldBy = fan AND holdExpires > now()

  alt "Paid" when "the hold is valid and the card is approved" {
    db       --> api      : valid
    api       -> payments : POST /charges header Idempotency-Key
    payments --> api      : 201 approved
    api       -> db       : UPDATE seat SET booked WHERE holdId = h-77; INSERT booking
    db       --> api      : 1 row
    api      --> lb       : 201 {"bookingId": "b-301"}
    lb       --> fan      : 201 {"bookingId": "b-301"}
  } alt "Payment declined" when "the provider declines the card" {
    db       --> api      : valid
    api       -> payments : POST /charges header Idempotency-Key
    payments --> api      : 402 declined
    api      --> lb       : 402 {"error": "card_declined"}
    lb       --> fan      : 402 {"error": "card_declined"}
  } alt "Hold expired" when "the deadline passed or the hold is not the fan's" {
    db  --> api : no valid hold
    api --> lb  : 409 {"error": "hold_expired"}
    lb  --> fan : 409 {"error": "hold_expired"}
  }
}
`,"../practice/problems/trending-topics/given.proschi":`title "Trending Topics" "Finds the terms whose volume is spiking and serves each location's trends list"

user       "User"          [Actor]
tweets     "Tweet Service" [REST API]  x16 @tweets "Takes new tweets; already exists"
tweetstore "Tweet Store"   [Cassandra] x3 @tweets "Every tweet, the source of truth; already exists"

user   -> tweets     : HTTPS
tweets -> tweetstore : write tweets

traffic {
  "Post tweet"     20k rps
  "Count tweet"    20k rps
  "Publish trends" 200 rps
  "Get trends"     30k rps mix "Cache hit" 99%, "Cache miss" 1%
}

requirements {
  p99 "Post tweet" < 80ms
  p99 "Get trends" < 50ms
  availability "Get trends" >= 99.99%
  durable "Post tweet"
  survive any node failure
  cost <= 11000 usd/month
}

test "Posting a tweet never waits for counting" {
  "Post tweet" starts at user
  "Post tweet" writes tweetstore before responding
  "Post tweet" calls any queue
  "Post tweet" never waits for any queue
  "Post tweet" never calls any cache
}

test "Tweets are counted in the stream, in memory" {
  "Count tweet" starts at any queue
  "Count tweet" never calls any cache or any database
}

test "Trends are ranked ahead of time and served from a cache" {
  "Publish trends" uses SET on any cache
  "Get trends" uses GET on any cache before any database
  "Get trends" scenario "Cache hit" never calls any database
  "Get trends" scenario "Cache miss" uses SET on any cache after any database
  "Get trends" never calls tweetstore
}
`,"../practice/problems/trending-topics/solution.proschi":`import "problem.proschi"

firehose "Firehose"       [Kafka]             x3 @trends "Every new tweet as an event, partitioned by term after extraction"
detector "Trend Detector" [Java]              x16 @trends "Summingbird on Storm: counts terms per location in sliding windows, in memory"
cache    "Trends Cache"   [Redis]             x2 @trends "The ranked trends list of every location"
trendsdb "Trends Store"   [MySQL]             x2 @trends "The last published list per location, to refill the cache"
lb       "Load Balancer"  [AWS Load Balancer] x2 @platform
api      "Trends API"     [REST API]          x24 @trends "Serves a location's trends list"

tweets   -> firehose : produce
firehose -> detector : consume
detector -> cache    : SET
detector -> trendsdb : SQL
user     -> lb       : HTTPS
lb       -> api      : HTTPS
api      -> cache    : RESP
api      -> trendsdb : SQL

entity TrendList in trendsdb "The ranked trends of one location, published every few seconds" {
  locationId  int key
  trends      json
  publishedAt time
}

decision "Count in the stream, off the tweet's write path" {
  because "Posting a tweet only hands an event to the firehose; counting can fall behind during a spike without slowing a single post down"
  rejected "Increment counters while posting" "Every tweet would wait for a counter store, and a spike of 25 times the normal rate would hit it head on"
}
decision "Keep the windows in the detector's memory" {
  because "Each tweet touches a dozen counters (terms times locations); a count-min sketch and a top-K heap per window and location take those updates in memory, and only the ranked result leaves the detector"
  rejected "A counter per term in Redis or a database" "Hundreds of thousands of increments a second on a shared store, to answer a question that needs only the top fifty"
}
decision "Rank ahead of time, serve from a cache" {
  because "A trends request reads one precomputed list: the work is done once per location every five seconds, not once per reader"
  rejected "Count at read time over the tweet store" "A GROUP BY over the last hour of tweets for every one of 30k reads a second"
}
decision "Trend = unusual growth, not volume" because "Ranking compares each term's recent count with its own baseline, so a term that is always popular does not crowd out one that is spiking"

usecase "Post tweet" "A user posts a tweet" {
  user        -> tweets     : POST /tweets json {"text": "Watching the #WorldCup final"}
  tweets      -> tweetstore : INSERT tweet
  tweetstore --> tweets     : ok
  tweets     ->> firehose   : PRODUCE TweetCreated
  tweets     --> user       : 201 {"id": 1541815603606036480}
}

usecase "Count tweet" "The detector adds a tweet's terms to its windows" {
  firehose  -> detector : TweetCreated 1541815603606036480
  detector --> firehose : commit offset
}

usecase "Publish trends" "Every five seconds, a location's trends are ranked and published" {
  detector  -> cache    : SET trends:23424977 top 50
  cache    --> detector : ok
  detector  -> trendsdb : UPSERT trend_lists 23424977
  trendsdb --> detector : ok
}

usecase "Get trends" "A user opens a location's trends" {
  user -> lb  : GET /trends/23424977
  lb   -> api : GET /trends/23424977

  alt "Cache hit" when "the location's list is in Redis" {
    api    -> cache : GET trends:23424977
    cache --> api   : top 50
  } alt "Cache miss" when "Redis lost the list" {
    api       -> cache    : GET trends:23424977
    cache    --> api      : nil
    api       -> trendsdb : SELECT trends FROM trend_lists
    trendsdb --> api      : top 50
    api       -> cache    : SET trends:23424977 top 50
    cache    --> api      : ok
  }
  api --> lb   : 200 {"trends": ["#WorldCup", "Messi"]}
  lb  --> user : 200 {"trends": ["#WorldCup", "Messi"]}
}
`,"../practice/problems/url-shortener/given.proschi":`title "URL Shortener" "Turns long URLs into short codes and redirects visitors to them"

visitor "Visitor" [Actor]

traffic {
  "Redirect" 10k rps mix "Cache hit" 95%, "Cache miss" 5%
  "Shorten"  100 rps
}

requirements {
  p99 "Redirect" < 50ms
  p99 "Shorten" < 200ms
  availability "Redirect" >= 99.9%
  durable "Shorten"
  survive any node failure
  cost <= 3000 usd/month
}

test "Redirects read the cache first" {
  "Redirect" uses GET on any cache before any database
  "Redirect" scenario "Cache hit" never calls any database
}

test "Misses fill the cache" {
  "Redirect" scenario "Cache miss" uses SET on any cache after any database
}

test "Codes are stored before they are returned" {
  "Shorten" writes any database before responding
  "Shorten" responds 201
}

test "Redirects redirect" {
  "Redirect" calls any service with GET /{code}
  "Redirect" responds 302
}
`,"../practice/problems/url-shortener/solution.proschi":`import "problem.proschi"

lb    "Load Balancer" [AWS Load Balancer] x2
api   "Shortener API" [REST API]          x12 @links "Creates codes and serves redirects"
cache "Code Cache"    [Redis]             x2 @links "Recently opened codes and their targets"
db    "Links DB"      [DynamoDB]          x2 @links "Every code and its target"

visitor -> lb
lb      -> api   : HTTPS
api     -> cache : GET / SET
api     -> db    : read / write

entity Url in db "One short code and where it points" {
  code      string key
  target    string
  createdAt time   index
}

decision "Cache redirects in Redis" {
  because "Reads outnumber writes 100:1 and p99 must stay under 50 ms"
  rejected "Database reads only" "Every redirect pays a database round trip"
}
decision "Base62 codes from a counter" because "Short, unique, no collisions to retry"

usecase "Shorten" "Create a short code for a long URL" {
  visitor -> lb      : POST /links json {"target": "https://example.com/a/long/path"}
  lb      -> api     : POST /links
  api     -> db      : PutItem Url
  db     --> api     : ok
  api    --> lb      : 201 {"code": "aZ3x9"}
  lb     --> visitor : 201 {"code": "aZ3x9"}
}

usecase "Redirect" "Send a visitor to the target of a code" {
  visitor -> lb    : GET /aZ3x9
  lb      -> api   : GET /aZ3x9
  api     -> cache : GET code:aZ3x9

  alt "Cache hit" when "the code was opened recently" {
    cache --> api : target
  } alt "Cache miss" when "the code is not cached" {
    cache --> api   : nil
    api    -> db    : GetItem Url
    db    --> api   : target
    api   ->> cache : SET code:aZ3x9
  }
  api --> lb      : 302 Location
  lb  --> visitor : 302 Location
}
`,"../practice/problems/video-streaming/given.proschi":`title "Video Platform" "Creators upload videos; viewers stream them from the edge"

creator    "Creator"    [Actor]
viewer     "Viewer"     [Actor]
transcoder "Transcoder" [AWS ECS] x10 @media "Turns an original into HLS renditions; a minute per video"

capacity {
  transcoder 0.5 rps latency 60s cost 200 usd/month
}

traffic {
  "Upload video"    2 rps
  "Transcode video" 2 rps
  "Open video"      5k rps  mix "Cache hit" 95%, "Cache miss" 5%
  "Stream video"    10k rps mix "Edge hit" 99%, "Edge miss" 1%
}

requirements {
  p99 "Upload video" < 1s
  p99 "Open video" < 75ms
  p99 "Stream video" < 600ms
  availability "Stream video" >= 99.99%
  durable "Upload video"
  survive any node failure
  cost <= 2500000 usd/month
}

test "The file goes straight to object storage, never through a server" {
  in "Upload video" creator calls any storage
  in "Upload video" any service or any function never calls any storage
  "Upload video" writes any database before responding
  "Upload video" responds 201
}

test "Transcoding is queued, never in the request path" {
  "Upload video" never waits for transcoder
  "Upload video" calls any queue
  "Transcode video" starts at any queue
  "Transcode video" calls transcoder
  "Transcode video" calls any database after any storage
  "Transcode video" uses PUT on any storage before any database
}

test "Segments are served by a CDN, with storage as its origin" {
  "Stream video" calls any cdn before any storage
  "Stream video" scenario "Edge hit" never calls any storage
  "Stream video" never calls any service
  no path from viewer to any storage
}

test "Video pages read metadata from a cache" {
  "Open video" uses GET on any cache before any database
  "Open video" scenario "Cache hit" never calls any database
}
`,"../practice/problems/video-streaming/solution.proschi":`import "problem.proschi"

lb     "Load Balancer"  [AWS Load Balancer] x2 @platform
api    "Video API"      [REST API]          x6 @media "Registers uploads, serves video pages"
cache  "Metadata Cache" [Redis]             x2 @media "Video metadata of popular videos"
db     "Videos DB"      [PostgreSQL]        x2 @media "Title, owner, status and manifest of every video"
jobs   "Transcode Jobs" [AWS SQS]           x2 @media "One message per uploaded original"
bucket "Video Storage"  [AWS S3]            x2 @media "Originals and HLS renditions"
cdn    "CDN"            [AWS CloudFront]    x2 @media "Caches segments near viewers; the bucket is its origin"

creator    -> lb
creator    -> bucket     : presigned PUT
viewer     -> lb
viewer     -> cdn
lb         -> api        : HTTPS
api        -> db         : SQL
api        -> cache      : GET / SET
bucket     -> jobs       : ObjectCreated
jobs       -> transcoder : deliver
transcoder -> bucket     : GET original, PUT renditions
transcoder -> db         : mark ready
cdn        -> bucket     : origin fetch

entity Video in db "One uploaded video" {
  videoId     uuid   key
  ownerId     string index
  title       string
  status      string
  manifestUrl string optional
  createdAt   time   index
}

entity Original in bucket "The file as uploaded" {
  key  string key
  size int
}

entity Segment in bucket "A few seconds of one rendition, immutable" {
  key        string key
  resolution string
  duration   int
}

decision "Upload straight to S3 with a presigned URL" {
  because "A 2 GB file takes minutes over the creator's connection; the API only records the video and signs a URL, so its request stays fast and no server copies the bytes"
  rejected "Upload through the API" "Every byte crosses the load balancer and the API, the upload request lasts minutes, and API replicas sit busy copying files"
}
decision "Transcode asynchronously through a queue fed by storage events" {
  because "The original exists only once the creator's PUT completes; S3 announces it on the queue, the fleet works at its own pace and the queue absorbs upload spikes"
  rejected "Transcode in the upload request" "A minute-long request ties up the API and times out; a burst of uploads would need a fleet sized for the peak"
  rejected "The API calls the transcoder directly" "Nothing keeps the job when every transcoder is busy or one crashes"
}
decision "Serve segments from a CDN with S3 as origin" {
  because "About 100 PB a month leave for viewers; from the CDN that is about $2.1M at $0.02/GB, from S3 about $9.3M at $0.09/GB. Segments are immutable, so 99% are served at the edge and S3 sees only the misses"
  rejected "Viewers read S3 directly" "Same latency, but four and a half times the egress bill, and four storage replicas just for the request rate"
  rejected "Serve segments through the API or a load balancer" "The bytes still leave S3 at storage prices, and servers copy every segment"
}
decision "Metadata in PostgreSQL, cached in Redis" because "Video pages are thousands of times more frequent than uploads and mostly for popular videos; the cache keeps page loads fast and the database small"

usecase "Upload video" "A creator registers a video and uploads the file straight to storage" {
  creator -> lb      : POST /videos json {"title": "My trip", "size": 2000000000}
  lb      -> api     : POST /videos
  api     -> db      : INSERT video v-9 status uploading
  db     --> api     : ok
  api    --> lb      : 201 {"videoId": "v-9", "uploadUrl": "https://bucket.s3.amazonaws.com/originals/v-9.mp4?X-Amz-Signature=…"}
  lb     --> creator : 201 {"videoId": "v-9", "uploadUrl": "https://bucket.s3.amazonaws.com/originals/v-9.mp4?X-Amz-Signature=…"}
  creator -> bucket  : ~2GB PUT /originals/v-9.mp4
  bucket ->> jobs    : SEND ObjectCreated {"key": "originals/v-9.mp4"}
  bucket --> creator : 200
}

usecase "Transcode video" "The queue hands a transcoder one original; the video is ready once its renditions are stored" {
  jobs        -> transcoder : ObjectCreated {"key": "originals/v-9.mp4"}
  transcoder  -> bucket     : GET /originals/v-9.mp4
  bucket     --> transcoder : original
  transcoder  -> bucket     : PUT /hls/v-9/1080p/*.ts
  bucket     --> transcoder : 200
  transcoder  -> db         : UPDATE video v-9 status ready
  db         --> transcoder : ok
  transcoder --> jobs       : ack
}

usecase "Open video" "A viewer opens a video page" {
  viewer -> lb    : GET /videos/v-9
  lb     -> api   : GET /videos/v-9
  api    -> cache : GET video:v-9

  alt "Cache hit" when "the video is popular" {
    cache --> api : metadata
  } alt "Cache miss" when "the video was not opened recently" {
    cache --> api   : nil
    api    -> db    : SELECT video v-9
    db    --> api   : 1 row
    api   ->> cache : SET video:v-9 EX 300
  }
  api --> lb     : 200 {"title": "My trip", "manifest": "https://cdn.example.com/hls/v-9/master.m3u8"}
  lb  --> viewer : 200 {"title": "My trip", "manifest": "https://cdn.example.com/hls/v-9/master.m3u8"}
}

usecase "Stream video" "The player fetches the next segment" {
  viewer -> cdn : ~4MB GET /hls/v-9/1080p/00042.ts

  alt "Edge hit" when "the segment is cached at the edge" {
    cdn --> viewer : 200 video/MP2T
  } alt "Edge miss" when "first request for the segment at this edge" {
    cdn     -> bucket : ~4MB GET /hls/v-9/1080p/00042.ts
    bucket --> cdn    : 200
    cdn    --> viewer : 200 video/MP2T
  }
}
`,"../practice/problems/view-counting/given.proschi":`title "View Counting" "Counts unique viewers of every post in near real time"

reader "Reader" [Actor]

traffic {
  "Record view"    20k rps
  "Filter view"    20k rps mix "Counted" 90%, "Ignored" 10%
  "Count view"     18k rps mix "Counter in Redis" 99%, "Counter evicted" 1%
  "Persist counts" 2k rps
  "Read count"     10k rps
}

requirements {
  p99 "Record view" < 60ms
  p99 "Read count" < 60ms
  availability "Record view" >= 99.9%
  availability "Read count" >= 99.9%
  durable "Record view"
  survive any node failure
  cost <= 10000 usd/month
}

test "Recording a view never waits for counting" {
  "Record view" writes any queue before responding
  "Record view" never calls any cache or any database
  "Record view" responds 2xx
}

test "Views are filtered before they are counted" {
  "Filter view" starts at any queue
  "Filter view" calls any cache
  "Filter view" scenario "Counted" calls any queue
  "Filter view" scenario "Ignored" never calls any queue
}

test "Unique viewers go into a HyperLogLog in Redis, not a database" {
  "Count view" starts at any queue
  "Count view" every scenario uses PFADD on any cache
  "Count view" scenario "Counter in Redis" never calls any database
  "Count view" scenario "Counter evicted" calls any database before any cache
}

test "Redis serves the counts; the database is a backup written in batches" {
  "Persist counts" calls any database after any cache
  "Read count" uses PFCOUNT on any cache
  "Read count" never calls any database
}
`,"../practice/problems/view-counting/solution.proschi":`import "problem.proschi"

lb        "Load Balancer"   [AWS Load Balancer] x2 @platform
collector "Event Collector" [Go]                x16 @data "Takes view events and produces them to Kafka"
api       "Counts API"      [REST API]          x8 @data "Serves the view count of a post"
kafka     "Kafka"           [Kafka]             x3 @data "Topics: raw views and counted views"
nazar     "Nazar"           [Go]                x16 @data "Decides whether a view counts"
state     "Nazar State"     [Redis]             x2 @data "Recent views per user and post, for the rules"
abacus    "Abacus"          [Go]                x16 @data "Adds counted views to each post's HyperLogLog"
counts    "View Counters"   [Redis]             x2 @data "One HyperLogLog per post, about 12 KB each"
store     "Counter Store"   [Cassandra]         x3 @data "Every post's counter, written every 10 seconds"

reader    -> lb
lb        -> collector : HTTPS
lb        -> api       : HTTPS
collector -> kafka     : produce
kafka     -> nazar     : consume
nazar     -> state     : RESP
nazar     -> kafka     : produce
kafka     -> abacus    : consume
abacus    -> counts    : RESP
abacus    -> store     : CQL
api       -> counts    : RESP

entity ViewCounter in store "A post's HyperLogLog, copied from Redis every 10 seconds" {
  postId    string key
  hll       bytes
  updatedAt time
}

decision "Count unique viewers with HyperLogLog" {
  because "A HyperLogLog takes at most 12 KB per post and errs by about 0.81%, inside the few percent the count may be off; a set of user ids for a post with a million viewers takes megabytes"
  rejected "A row per viewer and post" "Exact, but storage and writes grow with every view of every post"
}
decision "Put Kafka between the event and the count" {
  because "The reader's request only produces an event; filtering and counting run seconds later and can fall behind without slowing pages down"
  rejected "Count in the request" "Every page view would wait for the rules and the counter"
}
decision "Flush counters to Cassandra every 10 seconds" {
  because "Redis may evict a counter; a copy every 10 seconds bounds the loss and costs one write per active post, not one per view"
  rejected "Write Cassandra on every view" "Ten times the writes for the same counter"
}

usecase "Record view" "A reader opens a post; the client reports the view" {
  reader     -> lb        : POST /events json {"type": "view", "post": "t3_6da600", "user": "t2_1xk"}
  lb         -> collector : POST /events
  collector  -> kafka     : PRODUCE views
  kafka     --> collector : ok
  collector --> lb        : 202
  lb        --> reader    : 202
}

usecase "Filter view" "Nazar decides whether the view should count" {
  kafka -> nazar : ViewEvent t3_6da600 t2_1xk
  nazar -> state : INCR seen:t2_1xk:t3_6da600

  alt "Counted" when "the user has not viewed the post recently" {
    state --> nazar : 1
    nazar  -> kafka : PRODUCE counted-views
    kafka --> nazar : ok
  } alt "Ignored" when "a repeat view or a bot" {
    state --> nazar : 7
  }
  nazar --> kafka : commit offset
}

usecase "Count view" "Abacus adds a counted view to the post's counter" {
  kafka -> abacus : CountedView t3_6da600 t2_1xk

  alt "Counter in Redis" when "the post's counter is in Redis" {
    abacus  -> counts : PFADD views:t3_6da600 t2_1xk
    counts --> abacus : 1
  } alt "Counter evicted" when "Redis evicted the counter" {
    abacus  -> store  : SELECT hll FROM view_counters
    store  --> abacus : hll
    abacus  -> counts : SET views:t3_6da600 hll
    counts --> abacus : ok
    abacus  -> counts : PFADD views:t3_6da600 t2_1xk
    counts --> abacus : 1
  }
  abacus --> kafka : commit offset
}

usecase "Persist counts" "Every 10 seconds, Abacus copies the counters that changed" {
  abacus  -> counts : GET views:t3_6da600
  counts --> abacus : hll
  abacus  -> store  : INSERT view_counters
  store  --> abacus : ok
}

usecase "Read count" "Show a post's view count" {
  reader  -> lb     : GET /posts/t3_6da600/views
  lb      -> api    : GET /posts/t3_6da600/views
  api     -> counts : PFCOUNT views:t3_6da600
  counts --> api    : 48210
  api    --> lb     : 200 {"views": 48210}
  lb     --> reader : 200 {"views": 48210}
}
`,"../practice/problems/web-crawler/given.proschi":`title "Web Crawler" "Crawls billions of pages a month without hammering any website"

web "Websites" [Third Party API] "Millions of hosts; a fetch takes about 300 ms and returns about 100 KB of HTML"

capacity {
  web 100k rps latency 300ms
}

traffic {
  "Crawl page"  2k rps mix "Host ready" 88%, "Fetch failed" 2%, "Host busy" 10%
  "Parse links" 1.8k rps
}

requirements {
  p99 "Crawl page" < 1500ms
  p99 "Parse links" < 200ms
  availability >= 99.9%
  durable "Crawl page"
  survive any node failure
  cost <= 4000 usd/month
}

test "The frontier is a durable queue" {
  "Crawl page" starts at any queue
  "Parse links" starts at any queue
}

test "A host is asked before it is fetched" {
  "Crawl page" uses GET on any cache before web
  "Crawl page" scenario "Host busy" never calls web
  "Crawl page" scenario "Host busy" writes any queue before responding
}

test "A URL leaves the frontier only once its page is stored" {
  "Crawl page" scenario "Host ready" writes any storage before responding
  "Crawl page" handles failure of web
  "Crawl page" scenario "Fetch failed" writes any queue before responding
}

test "Links are deduplicated before they reach the frontier" {
  "Parse links" calls any cache or any database before any queue
  "Parse links" never calls web
}
`,"../practice/problems/web-crawler/solution.proschi":`import "problem.proschi"

frontier "URL Frontier"  [Kafka]  x3 @crawl "URLs to crawl, partitioned by host so one fetcher owns each host"
fetchers "Fetchers"      [Go]     x4 @crawl "Download pages, one host at a time per partition"
hosts    "Host State"    [Redis]  x2 @crawl "Per host: robots.txt rules and the earliest time of the next fetch"
pages    "Page Store"    [AWS S3] x3 @crawl "Every fetched page, compressed, keyed by URL hash"
fetched  "Fetched Pages" [Kafka]  x2 @crawl "One event per stored page, for the parsers"
parsers  "Parsers"       [Go]     x3 @crawl "Extract links, normalise them and drop the ones already seen"
seen     "Seen URLs"     [Redis]  x3 @crawl "A Bloom filter and a set of URL hashes, sharded by hash"

frontier -> fetchers : next URL of a host
fetchers -> hosts    : politeness and robots.txt
fetchers -> web      : HTTP GET
fetchers -> pages    : store page
fetchers -> fetched  : PageFetched
fetchers -> frontier : re-enqueue
fetched  -> parsers  : PageFetched
parsers  -> pages    : read page
parsers  -> seen     : check and add
parsers  -> frontier : enqueue new URLs

entity HostState in hosts "What the crawler knows about one host" {
  host        string key
  robotsRules json
  nextFetchAt time
  crawlDelay  int
}

entity Page in pages "One fetched page" {
  urlHash   string key
  url       string
  fetchedAt time
  status    int
  html      bytes
}

decision "Partition the frontier by host" {
  because "All URLs of one host land in one partition, read by one fetcher, so no two fetchers ever hit the same host at once"
  rejected "One shared FIFO queue" "Links cluster by host: a page with 50 links to its own site would send 50 fetchers to it at the same moment"
}
decision "Check the host before every fetch" {
  because "robots.txt and a crawl delay per host keep the crawler polite; a URL whose host is not ready goes back to the frontier with a due time"
  rejected "Fetch as fast as the fetchers allow" "Small sites see thousands of requests a second and block the crawler, or go down"
}
decision "Deduplicate URLs before they enter the frontier" {
  because "A page links to about 50 URLs and almost all were seen before; checking 90k links a second against an in-memory Bloom filter keeps the frontier to new URLs only"
  rejected "Deduplicate at fetch time" "The frontier fills with duplicates, and fetchers spend their time looking them up"
  rejected "A database table of seen URLs" "90k lookups and inserts a second need many database nodes; the filter's memory is cheaper"
}
decision "Store before acknowledging the URL" because "A fetcher that crashes mid-page leaves the URL in the frontier, so it is fetched again instead of lost"

usecase "Crawl page" "A fetcher takes the next URL of a host and downloads it, if the host is ready" {
  frontier -> fetchers : URL https://example.com/a (host example.com)
  fetchers -> hosts    : GET host:example.com robots rules and next fetch time

  alt "Host ready" when "the host's crawl delay has passed and robots.txt allows the URL" {
    hosts    --> fetchers : allowed, due
    fetchers  -> hosts    : SET host:example.com next fetch = now + crawl delay
    fetchers  -> web      : ~100KB GET https://example.com/a
    web      --> fetchers : 200 text/html
    fetchers  -> pages    : ~100KB PUT pages/3f9a1c
    pages    --> fetchers : ok
    fetchers  -> fetched  : PUBLISH PageFetched 3f9a1c
    fetched  --> fetchers : ack
    fetchers --> frontier : commit offset
  } alt "Fetch failed" when "the host times out or refuses the connection" {
    hosts    --> fetchers : allowed, due
    fetchers  -> hosts    : SET host:example.com next fetch = now + backoff
    fetchers  -x web      : GET https://example.com/a
    fetchers  -> frontier : ENQUEUE https://example.com/a retry 3 of 5, due after backoff
    frontier --> fetchers : ack
    fetchers --> frontier : commit offset
  } alt "Host busy" when "the host was fetched less than its crawl delay ago" {
    hosts    --> fetchers : next fetch in 4 s
    fetchers  -> frontier : ENQUEUE https://example.com/a due in 4 s
    frontier --> fetchers : ack
    fetchers --> frontier : commit offset
  }
}

usecase "Parse links" "A parser extracts the links of a stored page and queues the new ones" {
  fetched   -> parsers  : PageFetched 3f9a1c
  parsers   -> pages    : ~100KB GET pages/3f9a1c
  pages    --> parsers  : html
  parsers   -> seen     : x50 SADD seen url hash (Bloom filter check)
  seen     --> parsers  : 3 of 50 are new
  parsers   -> frontier : x3 ENQUEUE new URL, partitioned by host
  frontier --> parsers  : ack
  parsers  --> fetched  : commit offset
}
`});function t(t){let n=e[`../practice/problems/${t}/given.proschi`],r=e[`../practice/problems/${t}/solution.proschi`];return n!==void 0&&r!==void 0?{given:n,solution:r}:void 0}export{t as referenceSolution};