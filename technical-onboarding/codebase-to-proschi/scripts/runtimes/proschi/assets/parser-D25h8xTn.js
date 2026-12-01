import{a as e,c as t,d as n,f as r,i,n as a,o,r as s,t as c,u as l}from"./kinds-BcOlmgM3.js";import{i as u,n as d,r as f,t as p}from"./resolve-CVcUgwqx.js";import{a as m,c as h,s as g,t as _}from"./palette-DT6685q3.js";var v=/[A-Za-z_]/,y=/[A-Za-z0-9_]/,ee=/[A-Za-z0-9_-]/,b=/[0-9]/,x=/[A-Za-z]/,te=/^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![A-Za-z0-9_])/,ne=/^[ \t]+(rps|rpm|rpd|ms|s|%|usd\/month|usd\/GB|MB\/s|GB\/s)(?![A-Za-z0-9_/])/;function S(e,t){let n=[],r=[],i=0,a=(e,n,i)=>r.push({severity:`error`,message:e,line:t,col:n,length:i});for(;i<e.length;){let t=e[i];if(t===` `||t===`	`||t===`\r`){i++;continue}if(t===`#`){let t=n[n.length-1],r=t?.kind===`ident`&&t.value===`color`?te.exec(e.slice(i)):null;if(!r)break;n.push({kind:`hex`,value:r[0],col:i+1,length:r[0].length}),i+=r[0].length;continue}let r=i;if(t===`:`){let t=C(e.slice(i+1));n.push({kind:`label`,value:t.trim(),col:r+1,length:e.length-r});break}if(t===`"`){let{value:t,end:o,closed:s}=ie(e,i);s||a(`Unterminated string`,r+1,e.length-r),n.push({kind:`string`,value:t,col:r+1,length:o-r}),i=o}else if(t===`[`){let t=e.indexOf(`]`,i+1);if(t===-1){a(`Missing ] after tech stack`,r+1,e.length-r),n.push({kind:`tech`,value:e.slice(i+1).trim(),col:r+1,length:e.length-r});break}n.push({kind:`tech`,value:e.slice(i+1,t).trim(),col:r+1,length:t+1-r}),i=t+1}else{if(t===`-`){let t=[`->>`,`-->`,`->`].find(t=>e.startsWith(t,i)),a=e.startsWith(`-x`,i)&&!y.test(e[i+2]??``);if(t||a){let e=t??`-x`;n.push({kind:`arrow`,value:e,col:r+1,length:e.length}),i+=e.length;continue}if(b.test(e[i+1]??``)){for(i++;i<e.length&&b.test(e[i]);)i++;n.push({kind:`number`,value:e.slice(r,i),col:r+1,length:i-r});continue}}if(b.test(t)){i=re(e,i);let t=e.slice(r,i).replace(/[ \t]+/g,``),a=/^\d+$/.test(t)?`number`:`quantity`;n.push({kind:a,value:t,col:r+1,length:i-r})}else if(t===`=`)n.push({kind:`op`,value:`=`,col:r+1,length:1}),i++;else if(t===`$`&&v.test(e[i+1]??``)){for(i++;i<e.length&&y.test(e[i]);)i++;n.push({kind:`const`,value:e.slice(r,i),col:r+1,length:i-r})}else if(t===`<`||t===`>`){let a=e[i+1]===`=`?t+`=`:t;n.push({kind:`op`,value:a,col:r+1,length:a.length}),i+=a.length}else if(t===`@`){for(i++;i<e.length&&ee.test(e[i]);)i++;i===r+1&&a(`Expected a team name after @`,r+1,1),n.push({kind:`team`,value:e.slice(r+1,i),col:r+1,length:i-r})}else if(t===`/`){for(;i<e.length&&!/\s/.test(e[i]);)i++;n.push({kind:`path`,value:e.slice(r,i),col:r+1,length:i-r})}else if(v.test(t)){let a=n[n.length-1],o=a?.kind===`ident`&&a.value===`header`?/^[A-Za-z0-9_]+(?:-[A-Za-z0-9_]+)+/.exec(e.slice(i)):null;if(o){i+=o[0].length,n.push({kind:`ident`,value:o[0],col:r+1,length:i-r});continue}for(;i<e.length&&y.test(e[i]);)i++;if(i===r+1&&t===`x`&&e[i]===`$`&&v.test(e[i+1]??``)){for(i+=2;i<e.length&&y.test(e[i]);)i++;n.push({kind:`const`,value:e.slice(r,i),col:r+1,length:i-r});continue}if(/^x\d+$/.test(e.slice(r,i))&&e[i]===`.`&&b.test(e[i+1]??``))for(i++;i<e.length&&b.test(e[i]);)i++;n.push({kind:`ident`,value:e.slice(r,i),col:r+1,length:i-r})}else if(t===`.`&&v.test(e[i+1]??``)){for(i++;i<e.length&&y.test(e[i]);)i++;n.push({kind:`tag`,value:e.slice(r+1,i),col:r+1,length:i-r})}else if(t===`{`||t===`}`||t===`,`){let e=t===`{`?`lbrace`:t===`}`?`rbrace`:`comma`;n.push({kind:e,value:t,col:r+1,length:1}),i++}else a(`Unexpected character '${t}'`,r+1,1),i++}}return{tokens:n,diagnostics:r}}function re(e,t){let n=t;for(;n<e.length&&b.test(e[n]);)n++;if(e[n]===`.`&&b.test(e[n+1]??``))for(n++;n<e.length&&b.test(e[n]);)n++;let r=n;if(e[n]===`%`)return n+1;for(;n<e.length&&x.test(e[n]);)n++;if(n>r&&e[n]===`/`&&x.test(e[n+1]??``))for(n++;n<e.length&&x.test(e[n]);)n++;if(/^[kmb]?$/.test(e.slice(r,n))){let t=ne.exec(e.slice(n));t&&(n+=t[0].length)}return n}function ie(e,t){let n=``,r=t+1;for(;r<e.length;){let t=e[r];if(t===`\\`&&r+1<e.length)n+=e[r+1],r+=2;else{if(t===`"`)return{value:n,end:r+1,closed:!0};n+=t,r++}}return{value:n,end:e.length,closed:!1}}function C(e){let t=0,n=null;for(let r=0;r<e.length;r++){let i=e[r];if(n)i===`\\`?r++:i===n&&(n=null);else if(i===`"`)n=i;else if(i===`{`||i===`[`)t++;else if(i===`}`||i===`]`)t=Math.max(0,t-1);else if(i===`#`&&t===0&&(r===0||/\s/.test(e[r-1])))return e.slice(0,r)}return e}function ae(e){return new w().feed(e)}var w=class{depth=0;inString=!1;escaped=!1;feed(e){for(let t=0;t<e.length;t++){let n=e[t];this.escaped?this.escaped=!1:this.inString?n===`\\`?this.escaped=!0:n===`"`&&(this.inString=!1):n===`"`?this.inString=!0:n===`{`||n===`[`?this.depth++:(n===`}`||n===`]`)&&this.depth--}return this.depth}};function T(e){let t;for(let n=0;n<e.length;n++){let[r,i]=[e[n],e[n+1]];r.kind===`ident`&&i?.kind===`tag`&&i.col===r.col+r.length&&(e[n+2]?.kind===`arrow`||e[n-1]?.kind===`arrow`)?(t??=e.slice(0,n),t.push({...r,value:`${r.value}.${i.value}`,length:r.length+i.length}),n++):t?.push(r)}return t??e}var E=/^\{[^{}/]+\}$/,oe=/^(\d+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;function D(e){return e.split(`?`)[0].split(`/`)}function se(e){return D(e).some(e=>E.test(e))}function ce(e,t){let n=D(e),r=D(t);return n.length===r.length&&n.every((e,t)=>E.test(e)?r[t]!==``:e===r[t])}function le(e){return D(e).map(e=>oe.test(e)?`{id}`:e).join(`/`)}function ue(e){let t=e.indexOf(` `);return t===-1?{method:``,path:e}:{method:e.slice(0,t),path:e.slice(t+1)}}function de(e,t){if(se(e))return e;let{method:n,path:r}=ue(e);return t.find(e=>{let t=ue(e);return t.method===n&&se(t.path)&&ce(t.path,r)})||(n?`${n} ${le(r)}`:le(r))}function O(e){let t=/^(\d+(?:\.\d+)?)(.*)$/.exec(e.replace(/\s+/g,``));if(!t)return{error:`'${e}' is not a number`};let n=Number(t[1]),r=t[2],i=A.get(r);if(r===``||i)return i?{value:k(n*i.factor),unit:i.unit}:{value:n};let a=fe.get(r[0]),o=r.slice(1),s=A.get(o);return a&&(o===``||s)?s?{value:k(n*a*s.factor),unit:s.unit}:{value:k(n*a)}:{error:`Unknown unit '${r}' in '${e}'; use rps, rpm, rpd, ms, s, %, usd/month, MB/s, GB/s or usd/GB (with k, m or b for thousands, millions, billions)`}}var k=e=>Number(e.toPrecision(12)),fe=new Map([[`k`,1e3],[`m`,1e6],[`b`,1e9]]),A=new Map([[`rps`,{unit:`rps`,factor:1}],[`rpm`,{unit:`rps`,factor:1/60}],[`rpd`,{unit:`rps`,factor:1/86400}],[`ms`,{unit:`ms`,factor:1}],[`s`,{unit:`ms`,factor:1e3}],[`%`,{unit:`%`,factor:1}],[`usd/month`,{unit:`usd/month`,factor:1}],[`MB/s`,{unit:`MBps`,factor:1}],[`GB/s`,{unit:`MBps`,factor:1e3}],[`usd/GB`,{unit:`usd/GB`,factor:1}]]),pe=[{path:`stdlib/core.proschi`,source:`# Proschi standard library: the root types. Bundled with the parser, so every
# diagram sees them. The format is in docs/design/typed-components.md.
#
# updated: 2026-11-10
#
# Rules for stdlib files:
# - Only \`type\` and \`abstract type\` blocks, blank lines and comments.
# - A type named after a catalog tech stack (src/catalog/componentCatalog.ts)
#   is drawn with that tech's icon and must have the kind the catalog gives it
#   (stdlib.test.ts checks both). Every catalog tech has a type.
# - An abstract type, or any type the catalog does not know, must not share
#   a name or an alias with a catalog tech: the catalog name always wins.
# - Names of the types the catalog does not know, all abstract:
#   - a top level under Component is one word: a layer of a design (Edge,
#     Compute, Data, Messaging, External) or a family of drawings (Caller,
#     Shape, Annotation, Group);
#   - below it, a type is named in English words like a catalog tech, in
#     brackets when there are several, with acronyms written as the catalog
#     writes them (SQL, NoSQL, HTTP): [Coordination Store], Platform;
#   - a type that narrows another one ends with that type's name:
#     [HTTP Service] under Service, [Document NoSQL Database] under
#     [NoSQL Database], [Distributed SQL Database] under Database.
# - Simulation numbers (latencyMs, rps, …) go here only when they equal what
#   sim/profiles.ts already gives the tech, so diagrams simulate as before.
# - An op a practice problem's step already uses must have the access that
#   step has today (dsl/access.ts); stdlib.test.ts checks it.
# - Op names are unique along a type's chain, ignoring case: a parent's
#   upper-case plain words (WRITE, SEND) are not repeated by its children.
#   A child declares an inherited op again only to change it, as DynamoDB's
#   Scan gives the key-value SCAN its multipliers.
# - Transaction control is \`op read\`: an op that only opens, commits, rolls
#   back or discards a transaction (SQL BEGIN, COMMIT, ROLLBACK; Redis MULTI,
#   EXEC, DISCARD; Spanner and Firestore BeginTransaction; Kafka
#   AddPartitionsToTxn, EndTxn) carries no data of its own. The statements
#   inside the transaction are steps of their own and carry its reads and
#   writes, so a read-only transaction stays a read and a use case does not
#   become a write by its BEGIN or COMMIT. An op that carries the
#   transaction's data has that data's access: DynamoDB TransactWriteItems
#   and TransactGetItems, Firestore Commit, etcd Txn, ZooKeeper multi, Cosmos
#   DB TransactionalBatch. stdlib.test.ts checks both.
# - A generic type (the catalog's [NoSQL Database], Cache, [Message Queue],
#   [Object Storage], [Search Engine], CDN, …) or an abstract parent declares
#   its family's standard vocabulary (key-value: GET, PUT, DELETE, SCAN;
#   queue: SEND, RECEIVE, ACK; objects: GET, PUT, DELETE, LIST), so every
#   product inherits it and adds its own API's names. Types whose requests
#   are the design's own API (Service, Worker, gRPC, WebSocket, the
#   languages, platforms and functions) declare no ops and stay open, and
#   so does AWS Global Accelerator, which carries any TCP or UDP traffic.
# - A change to the types in any stdlib file (a type, op, status, header,
#   doc or parent; not a comment) bumps the \`updated:\` date above to that
#   day. It is the "Last updated" date of every page of the built-in type
#   reference (docs/types/, plugins/typeReference.ts).
# - After editing, run \`npm run gen:stdlib\` to refresh sources.gen.ts.
#
# The top levels: Component, then Caller and Shape (clients), Annotation and
# Group (drawing aids), Edge, Compute, Data, Messaging and External.

abstract type Component {
  doc "Anything drawn on the diagram: the root of every type."
}

# Clients: who sends the first request.

abstract type Caller {
  kind client
  doc "Whoever sends the first request: a person, a browser or an app."
}

type Actor extends Caller {
  doc "A person who uses the system."
}

type Browser extends Caller {
  doc "A web browser running the site's pages."
}

type [Mobile App] extends Caller {
  doc "An iOS or Android app on the user's phone."
}

abstract type Shape {
  kind client
  doc "A plain shape, drawn without a product icon; it simulates as a client."
}

type Rectangle extends Shape {
  doc "A plain rectangle."
}

type Circle extends Shape {
  doc "A plain circle."
}

type Diamond extends Shape {
  doc "A plain diamond, often used for a decision."
}

type Cylinder extends Shape {
  doc "A plain cylinder, the usual sketch of storage."
}

type Cloud extends Shape {
  doc "A plain cloud shape, for the internet or a provider you do not detail."
}

# Drawing aids: they take no part in the simulation.

abstract type Annotation {
  kind other
  doc "A note on the diagram that takes no part in the simulation."
}

type Note extends Annotation {
  doc "A note shape with text, for remarks next to the components."
}

type [Text Note] extends Annotation {
  doc "Free text placed on the canvas."
}

type [Sticky Note] extends Annotation {
  doc "A sticky note on the canvas."
}

type Comment extends Annotation {
  doc "A review comment on the canvas."
}

abstract type Group {
  kind other
  doc "A box drawn around components that belong together."
}

type [Logical Group] extends Group {
  doc "A box around components that form one part of the design."
}

type [Network Boundary] extends Group {
  doc "A box around components in one network, such as a VPC or a subnet."
}

type [Security Zone] extends Group {
  doc "A box around components that share one trust level."
}

type [Service Group] extends Group {
  doc "A box around the components one team or service owns."
}
`},{path:`stdlib/cloud-aws.proschi`,source:`# Proschi standard library: Amazon Web Services. The rules are in core.proschi.

# Edge

type [AWS CloudFront] extends CDN {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  op write CreateInvalidation
  doc "Amazon CloudFront, the CDN of AWS."
}

type [AWS Route53] extends DNS {
  op write ChangeResourceRecordSets
  doc "Amazon Route 53, the DNS service of AWS, with health checks and latency routing."
}

type [AWS Load Balancer] extends [Load Balancer] {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  doc "Elastic Load Balancing: an application (L7) or network (L4) load balancer on AWS."
}

type [AWS API Gateway] extends [API Gateway] {
  doc "Amazon API Gateway, the managed API front door of AWS."
}

type [AWS WAF] extends WAF {
  doc "AWS WAF, the web application firewall in front of CloudFront, load balancers and API Gateway."
}

type [AWS Global Accelerator] extends Edge {
  doc "AWS Global Accelerator: anycast addresses that carry traffic over the AWS network to the nearest healthy region."
}

# Compute

type [AWS EC2] extends VM {
  doc "Amazon EC2, virtual machines on AWS."
}

type [AWS ECS] extends Docker {
  doc "Amazon ECS, which runs containers on AWS."
}

type [AWS Fargate] extends Docker {
  doc "AWS Fargate, containers on AWS without servers to manage."
}

type [AWS EKS] extends Kubernetes {
  doc "Amazon EKS, managed Kubernetes on AWS."
}

type [AWS Lambda] extends Function {
  doc "AWS Lambda, functions that run per request or event on AWS."
}

# Data

type [AWS RDS] extends Database {
  doc "Amazon RDS, managed relational databases on AWS (PostgreSQL, MySQL and others)."
}

type [AWS Aurora] extends Database {
  doc "Amazon Aurora, the AWS relational database compatible with PostgreSQL and MySQL, on shared distributed storage."
}

type [AWS DynamoDB] extends DynamoDB {
  doc "Amazon DynamoDB, the managed key-value and document database of AWS."
}

type [AWS DocumentDB] extends MongoDB {
  doc "Amazon DocumentDB, the AWS document database compatible with MongoDB."
}

type [AWS Keyspaces] extends Cassandra {
  doc "Amazon Keyspaces, the AWS wide-column database compatible with Cassandra."
}

type [AWS Neptune] extends [Graph NoSQL Database] {
  doc "Amazon Neptune, the graph database of AWS."
}

type [AWS ElastiCache] extends Redis {
  doc "Amazon ElastiCache, managed Redis, Valkey or Memcached on AWS."
}

type [AWS OpenSearch] extends OpenSearch {
  doc "Amazon OpenSearch Service, managed OpenSearch on AWS."
}

type [AWS Redshift] extends [Data Warehouse] {
  doc "Amazon Redshift, the data warehouse of AWS."
}

type [AWS Athena] extends [Data Warehouse] {
  op read  StartQueryExecution, GetQueryExecution, GetQueryResults
  doc "Amazon Athena, SQL queries over files in S3."
}

type [AWS S3] extends [Object Storage] {
  op read  GetObject, HeadObject, ListObjectsV2, ListObjects, GetObjectTagging, GetObjectAcl
  op read  ListMultipartUploads, ListParts, SelectObjectContent, HeadBucket, ListBuckets
  op write PutObject, CopyObject, DeleteObject, DeleteObjects, RestoreObject, PutObjectTagging, PutObjectAcl
  op write CreateMultipartUpload, UploadPart, UploadPartCopy, CompleteMultipartUpload, AbortMultipartUpload
  op write CreateBucket, DeleteBucket
  doc "Amazon S3, the object storage of AWS."
}

type [AWS EBS] extends [Block Storage] {
  doc "Amazon EBS, block volumes for EC2 instances."
}

type [AWS EFS] extends [Shared File System] {
  doc "Amazon EFS, a shared NFS file system on AWS."
}

# Messaging

type [AWS SQS] extends SQS {
  doc "Amazon SQS, the managed message queue of AWS."
}

type [AWS SNS] extends [Message Broker] {
  op write PublishBatch, CreateTopic, DeleteTopic
  doc "Amazon SNS, the pub/sub topics of AWS that fan out to queues, functions and phones."
}

type [AWS EventBridge] extends [Message Broker] {
  op write PutEvents, PutRule, PutTargets
  doc "Amazon EventBridge, the AWS event bus that routes events by rules."
}

type [AWS Kinesis] extends [Message Broker] {
  op read  GetRecords, GetShardIterator, SubscribeToShard, DescribeStream, ListShards
  op write PutRecord, PutRecords
  doc "Amazon Kinesis Data Streams, the partitioned stream of AWS."
}

type [AWS MSK] extends Kafka {
  doc "Amazon MSK, managed Kafka on AWS."
}

# External

type [AWS SES] extends [Email Service] {
  op write SendEmail, SendRawEmail, SendBulkEmail
  doc "Amazon SES, the email sending service of AWS."
}

type [AWS Cognito] extends [Auth Service] {
  op read  GetUser
  op write InitiateAuth, RespondToAuthChallenge, SignUp, ConfirmSignUp, GlobalSignOut
  doc "Amazon Cognito, user sign-up and sign-in on AWS."
}
`},{path:`stdlib/cloud-azure.proschi`,source:`# Proschi standard library: Microsoft Azure. The rules are in core.proschi.

# Edge

type [Azure CDN] extends CDN {
  doc "Azure CDN, the content delivery network of Azure."
}

type [Azure Front Door] extends CDN {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  doc "Azure Front Door, Azure's global entry point: CDN, load balancing and WAF at the edge."
}

type [Azure DNS] extends DNS {
  doc "Azure DNS, the DNS service of Azure."
}

type [Azure Load Balancer] extends [Load Balancer] {
  doc "Azure Load Balancer, the L4 load balancer of Azure."
}

type [Azure Application Gateway] extends [Load Balancer] {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  doc "Azure Application Gateway, the L7 load balancer of Azure, with an optional WAF."
}

type [Azure API Management] extends [API Gateway] {
  doc "Azure API Management, the API gateway and developer portal of Azure."
}

# Compute

type [Azure VM] extends VM {
  doc "Azure Virtual Machines, virtual machines on Azure."
}

type [Azure AKS] extends Kubernetes {
  doc "Azure Kubernetes Service, managed Kubernetes on Azure."
}

type [Azure Container Instances] extends Docker {
  doc "Azure Container Instances, containers on Azure without servers to manage."
}

type [Azure App Service] extends Platform {
  doc "Azure App Service, Azure's managed platform for web apps and APIs."
}

type [Azure Functions] extends Function {
  doc "Azure Functions, functions that run per request or event on Azure."
}

type [Azure Logic Apps] extends Function {
  doc "Azure Logic Apps, workflows of connectors that run on triggers."
}

# Data

type [Azure SQL] extends [SQL Server] {
  doc "Azure SQL Database, managed SQL Server on Azure."
}

type [Azure Database for PostgreSQL] extends PostgreSQL {
  doc "Azure Database for PostgreSQL, managed PostgreSQL on Azure."
}

type [Azure Database for MySQL] extends MySQL {
  doc "Azure Database for MySQL, managed MySQL on Azure."
}

type [Azure Cosmos DB] extends [Document NoSQL Database] {
  op read  ReadItem, ReadMany, QueryItems, ReadChangeFeed
  op write CreateItem, UpsertItem, ReplaceItem, PatchItem, DeleteItem, TransactionalBatch
  doc "Azure Cosmos DB, Azure's globally distributed multi-model database."
}

type [Azure Cache for Redis] extends Redis {
  doc "Azure Cache for Redis, managed Redis on Azure."
}

type [Azure AI Search] extends [Search Engine] {
  doc "Azure AI Search, the managed search service of Azure, with vector search."
}

type [Azure Blob Storage] extends [Object Storage] {
  op read  GetBlob, GetBlobProperties, GetBlobMetadata, GetBlockList, ListBlobs, ListContainers
  op write PutBlob, PutBlock, PutBlockList, PutPage, AppendBlock, CopyBlob, DeleteBlob
  op write SetBlobMetadata, SetBlobProperties, SnapshotBlob, LeaseBlob, CreateContainer, DeleteContainer
  doc "Azure Blob Storage, the object storage of Azure."
}

type [Azure Files] extends [Shared File System] {
  doc "Azure Files, managed SMB and NFS file shares on Azure."
}

type [Azure Disk Storage] extends [Block Storage] {
  doc "Azure Managed Disks, block volumes for Azure virtual machines."
}

# Messaging

type [Azure Queue Storage] extends [Message Queue] {
  op read  GetMessages, PeekMessages
  op write PutMessage, UpdateMessage, DeleteMessage, ClearMessages
  doc "Azure Queue Storage, simple message queues in an Azure storage account."
}

type [Azure Service Bus] extends [Message Broker] {
  op read  ReceiveMessages, PeekMessages
  op write SendMessages, CompleteMessage, AbandonMessage, DeadLetterMessage, DeferMessage, ScheduleMessages
  doc "Azure Service Bus, Azure's enterprise broker of queues and topics."
}

type [Azure Event Hubs] extends [Message Broker] {
  op read  ReceiveEvents
  op write SendEvents, UpdateCheckpoint
  doc "Azure Event Hubs, Azure's partitioned event stream, with a Kafka endpoint."
}

type [Azure Event Grid] extends [Message Broker] {
  op write PublishEvents
  doc "Azure Event Grid, Azure's event routing service."
}
`},{path:`stdlib/cloud-cloudflare.proschi`,source:`# Proschi standard library: Cloudflare. The rules are in core.proschi.

type Cloudflare extends CDN {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  doc "Cloudflare, the CDN and edge network in front of the origin."
}

type [Cloudflare Workers] extends Function {
  doc "Cloudflare Workers, functions that run at Cloudflare's edge locations."
}

type [Cloudflare R2] extends [AWS S3] {
  doc "Cloudflare R2, object storage with the S3 API and no egress fees."
}
`},{path:`stdlib/cloud-gcp.proschi`,source:`# Proschi standard library: Google Cloud. The rules are in core.proschi.

# Edge

type [GCP Cloud CDN] extends CDN {
  doc "Cloud CDN, the CDN of Google Cloud."
}

type [GCP Cloud DNS] extends DNS {
  doc "Cloud DNS, the DNS service of Google Cloud."
}

type [GCP Load Balancing] extends [Load Balancer] {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  doc "Cloud Load Balancing, Google Cloud's global and regional load balancers."
}

type [GCP Apigee] extends [API Gateway] {
  doc "Apigee, Google Cloud's API management platform."
}

# Compute

type [GCP Compute Engine] extends VM {
  doc "Compute Engine, virtual machines on Google Cloud."
}

type [GCP GKE] extends Kubernetes {
  doc "Google Kubernetes Engine, managed Kubernetes on Google Cloud."
}

type [GCP Cloud Functions] extends Function {
  doc "Cloud Functions, functions that run per request or event on Google Cloud."
}

type [GCP Cloud Run] extends Function {
  doc "Cloud Run, containers that run per request and scale to zero on Google Cloud."
}

type [GCP App Engine] extends Function {
  doc "App Engine, Google Cloud's managed platform for web apps."
}

# Data

type [GCP Cloud SQL] extends Database {
  doc "Cloud SQL, managed PostgreSQL, MySQL and SQL Server on Google Cloud."
}

type [GCP Spanner] extends [Distributed SQL Database] {
  op read  ExecuteSql, ExecuteStreamingSql, StreamingRead, BeginTransaction
  op write ExecuteBatchDml
  doc "Spanner, Google Cloud's globally distributed relational database with external consistency."
}

type [GCP Firestore] extends [Document NoSQL Database] {
  op read  GetDocument, ListDocuments, BatchGetDocuments, RunQuery, RunAggregationQuery, Listen, BeginTransaction
  op write CreateDocument, UpdateDocument, DeleteDocument, BatchWrite, Commit
  doc "Firestore, Google Cloud's serverless document database."
}

type [GCP Bigtable] extends [Wide-Column NoSQL Database] {
  op read  ReadRows, SampleRowKeys
  op write MutateRow, MutateRows, CheckAndMutateRow, ReadModifyWriteRow
  doc "Bigtable, Google Cloud's wide-column database for large, low-latency workloads."
}

type [GCP Memorystore] extends Redis {
  doc "Memorystore, managed Redis and Memcached on Google Cloud."
}

type [GCP BigQuery] extends [Data Warehouse] {
  doc "BigQuery, Google Cloud's serverless data warehouse."
}

type [GCP Cloud Storage] extends [Object Storage] {
  op write Insert, Patch, Update, Copy, Compose, Rewrite
  doc "Cloud Storage, the object storage of Google Cloud."
}

type [GCP Persistent Disk] extends [Block Storage] {
  doc "Persistent Disk, block volumes for Compute Engine."
}

# Messaging

type [GCP Pub/Sub] extends [Message Broker] {
  op read  Pull, StreamingPull
  op write Acknowledge, ModifyAckDeadline, CreateTopic, CreateSubscription, Seek
  doc "Pub/Sub, Google Cloud's global messaging service of topics and subscriptions."
}
`},{path:`stdlib/compute.proschi`,source:`# Proschi standard library: compute, the code you run. The rules are in
# core.proschi.

abstract type Compute {
  kind service
  protocol HTTP
  status 100, 101, 102, 103
  status 200, 201, 202, 203, 204, 205, 206, 207, 208, 226
  status 300, 301, 302, 303, 304, 307, 308
  status 400, 401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414, 415, 416, 417, 418
  status 421, 422, 423, 424, 425, 426, 428, 429, 431, 451
  status 500, 501, 502, 503, 504, 505, 506, 507, 508, 510, 511
  header Accept, Accept-Encoding, Accept-Language, Accept-Ranges, Age, Allow, Authorization
  header Cache-Control, Connection, Content-Disposition, Content-Encoding, Content-Language
  header Content-Length, Content-Range, Content-Type, Cookie, Date, ETag, Expires, Host
  header If-Match, If-Modified-Since, If-None-Match, If-Range, If-Unmodified-Since, Last-Modified
  header Link, Location, Origin, Range, Referer, Retry-After, Server, Set-Cookie, User-Agent, Vary
  header Upgrade, WWW-Authenticate, Proxy-Authorization, Strict-Transport-Security, Content-Security-Policy
  header Access-Control-Allow-Origin, Access-Control-Allow-Methods, Access-Control-Allow-Headers
  header Access-Control-Allow-Credentials, Access-Control-Max-Age, Access-Control-Request-Method
  header Forwarded, X-Forwarded-For, X-Forwarded-Host, X-Forwarded-Proto, X-Real-IP
  header X-Request-Id, X-Correlation-Id, Traceparent, Tracestate, Idempotency-Key
  header X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset
  header X-API-Key, X-Content-Type-Options, X-Frame-Options, Sec-WebSocket-Key, Sec-WebSocket-Accept, Sec-WebSocket-Protocol
  doc "Code you run: a service, a worker, a function or the platform it runs on; its own requests are named freely."
}

type Service extends Compute {
  doc "A program you run that answers requests, whatever it is written in."
}

type Worker extends Compute {
  doc "A background program that takes jobs or events from a queue and processes them."
}

# Interfaces.

abstract type [HTTP Service] extends Service {
  op read  GET, HEAD, OPTIONS, TRACE, CONNECT
  op write POST, PUT, PATCH, DELETE
  doc "A service whose requests are HTTP methods: GET, HEAD and OPTIONS read, POST, PUT, PATCH and DELETE write."
}

type [REST API] extends [HTTP Service] {
  doc "A service with a REST interface: resources over HTTP methods and status codes."
}

type GraphQL extends [HTTP Service] {
  protocol GraphQL
  op read  query, subscription
  op write mutation
  doc "A service with a GraphQL interface: queries read, mutations write."
}

type gRPC extends Service {
  protocol gRPC
  doc "A service with a gRPC interface: typed calls over HTTP/2, named by its own .proto file."
}

type WebSocket extends Service {
  protocol WebSocket
  doc "A service that keeps a WebSocket open to each client and pushes messages both ways, named freely."
}

type [SOAP API] extends Service {
  protocol SOAP
  doc "A service with a SOAP interface: XML messages over HTTP."
}

# Languages and frameworks: a service written in it.

type Java extends Service {
  doc "A service on the JVM, written in Java."
}

type [Spring Boot] extends Java {
  doc "A service built with Spring Boot."
}

type Kotlin extends Service {
  doc "A service written in Kotlin."
}

type Go extends Service {
  doc "A service written in Go."
}

type [Node.js] extends Service {
  doc "A service on Node.js, written in JavaScript or TypeScript."
}

type Python extends Service {
  doc "A service written in Python."
}

type Django extends Python {
  doc "A service built with Django."
}

type FastAPI extends Python {
  doc "A service built with FastAPI."
}

type Flask extends Python {
  doc "A service built with Flask."
}

type [Ruby on Rails] extends Service {
  doc "A service built with Ruby on Rails."
}

type [.NET] extends Service {
  doc "A service on .NET, written in C#."
}

type PHP extends Service {
  doc "A service written in PHP."
}

type Rust extends Service {
  doc "A service written in Rust."
}

type Elixir extends Service {
  doc "A service written in Elixir, on the Erlang VM."
}

# Where services run.

abstract type Platform extends Compute {
  doc "Where a service runs, drawn as the platform: it answers like the service on it."
}

type VM extends Platform {
  doc "A virtual machine running the service."
}

type Docker extends Platform {
  doc "A container running the service."
}

type Kubernetes extends Platform {
  doc "Pods on a Kubernetes cluster running the service."
}

# Functions.

type Function extends Compute {
  kind function
  doc "A serverless function: runs per request or event and scales to zero."
}
`},{path:`stdlib/data.proschi`,source:`# Proschi standard library: components that keep data. Queues and brokers
# are in messaging.proschi. The rules are in core.proschi.

abstract type Data {
  op read  READ, FETCH, LOOKUP
  op write WRITE, SAVE, STORE, RECORD, MARK, RESERVE, HOLD, BOOK
  doc "A component that keeps data: a database, cache, search index, warehouse or bucket."
}

# Relational databases.

type Database extends Data {
  kind database
  protocol SQL
  op read  SELECT, WITH, EXPLAIN, SHOW
  op write INSERT, UPDATE, DELETE, UPSERT, MERGE, TRUNCATE, LOCK
  # Transaction control: the statements inside carry the reads and writes.
  op read  BEGIN, COMMIT, ROLLBACK
  op write CREATE, ALTER, DROP
  doc "A relational database queried with SQL, whose product does not matter."
}

type PostgreSQL extends Database {
  op read  LISTEN
  op write NOTIFY, COPY, VACUUM
  doc "PostgreSQL, the open source relational database."
}

type MySQL extends Database {
  op write REPLACE
  doc "MySQL, the open source relational database."
}

type MariaDB extends MySQL {
  doc "MariaDB, the community fork of MySQL."
}

type SQLite extends Database {
  doc "SQLite, the embedded relational database in a single file."
}

type Oracle extends Database {
  doc "Oracle Database, the commercial relational database."
}

type [SQL Server] extends Database {
  doc "Microsoft SQL Server, the commercial relational database."
}

type TimescaleDB extends PostgreSQL {
  kind analytics
  doc "TimescaleDB, PostgreSQL extended for time series."
}

abstract type [Distributed SQL Database] extends Database {
  doc "A relational database that shards and replicates itself across nodes, keeping transactions."
}

type CockroachDB extends [Distributed SQL Database] {
  doc "CockroachDB, a distributed SQL database that speaks the PostgreSQL protocol."
}

type YugabyteDB extends [Distributed SQL Database] {
  doc "YugabyteDB, a distributed SQL database compatible with PostgreSQL."
}

type TiDB extends [Distributed SQL Database] {
  doc "TiDB, a distributed SQL database compatible with MySQL."
}

type Vitess extends [Distributed SQL Database] {
  doc "Vitess, which shards MySQL behind one SQL endpoint."
}

# NoSQL databases.

type [NoSQL Database] extends Data {
  kind database
  # The key-value vocabulary every product has under its own names.
  op read  GET, SCAN
  op write PUT, SET, DELETE
  doc "A non-relational database that partitions data by key, whose product does not matter."
}

type DynamoDB extends [NoSQL Database] {
  op read  GetItem, BatchGetItem, Query, TransactGetItems, DescribeTable
  op read  Scan latency 10 cost 25 # replaces the key-value SCAN: it reads the whole table
  op write PutItem, UpdateItem, DeleteItem, BatchWriteItem, TransactWriteItems
  op write ExecuteStatement, CreateTable, UpdateTable, DeleteTable
  doc "DynamoDB, the managed key-value and document database: reads by key or partition, a Scan reads the whole table."
}

abstract type [Document NoSQL Database] extends [NoSQL Database] {
  doc "A NoSQL database that stores JSON-like documents and queries their fields."
}

type MongoDB extends [Document NoSQL Database] {
  op read  find, findOne, aggregate, countDocuments, estimatedDocumentCount, distinct, watch
  op write insertOne, insertMany, updateOne, updateMany, replaceOne, deleteOne, deleteMany
  op write findOneAndUpdate, findOneAndReplace, findOneAndDelete, bulkWrite, createIndex
  doc "MongoDB, the document database."
}

type CouchDB extends [Document NoSQL Database] {
  doc "Apache CouchDB, a document database with an HTTP API and multi-primary replication."
}

type Couchbase extends [Document NoSQL Database] {
  op read  lookupIn, exists, query
  op write upsert, insert, replace, remove, mutateIn, touch, increment, decrement
  doc "Couchbase, a document database with a built-in cache."
}

abstract type [Wide-Column NoSQL Database] extends [NoSQL Database] {
  doc "A NoSQL database of rows with many columns, partitioned by key and sorted within a partition."
}

type Cassandra extends [Wide-Column NoSQL Database] {
  protocol CQL
  op read  SELECT
  op write INSERT, UPDATE, DELETE, BATCH, TRUNCATE
  doc "Apache Cassandra, the wide-column database queried with CQL."
}

type ScyllaDB extends Cassandra {
  doc "ScyllaDB, a Cassandra-compatible database written in C++."
}

type HBase extends [Wide-Column NoSQL Database] {
  op read  Exists
  op read  Scan latency 10 cost 25 # replaces the key-value SCAN: it reads the whole table
  op write Increment, Append, CheckAndMutate
  doc "Apache HBase, the wide-column database on HDFS."
}

abstract type [Graph NoSQL Database] extends [NoSQL Database] {
  protocol Cypher
  op read  MATCH, OPTIONAL, RETURN, CALL
  op write CREATE, MERGE, DELETE, DETACH, SET, REMOVE
  doc "A graph database: nodes and relationships, queried by pattern."
}

type Neo4j extends [Graph NoSQL Database] {
  doc "Neo4j, the graph database queried with Cypher."
}

abstract type [Coordination Store] extends Data {
  kind database
  op read  GET, WATCH
  op write PUT, DELETE
  doc "A small, strongly consistent store for configuration, leader election and locks."
}

type etcd extends [Coordination Store] {
  op read  Range, LeaseTimeToLive
  op write DeleteRange, Txn, Compact, LeaseGrant, LeaseRevoke, LeaseKeepAlive
  doc "etcd, the consistent key-value store behind Kubernetes."
}

type ZooKeeper extends [Coordination Store] {
  op read  getData, getChildren, exists, getACL, sync
  op write create, setData, setACL, multi
  doc "Apache ZooKeeper, the coordination service of znodes and watches."
}

# Caches.

type Cache extends Data {
  kind cache
  op read  GET, MGET
  op write SET, DELETE, EXPIRE
  doc "An in-memory key-value cache, whose product does not matter."
}

type Redis extends Cache {
  protocol RESP
  # Strings
  op read  GETRANGE, STRLEN
  op write SETNX, SETEX, PSETEX, GETSET, GETDEL, GETEX, MSET, MSETNX, APPEND, SETRANGE
  op write INCR, INCRBY, INCRBYFLOAT, DECR, DECRBY
  # Keys
  op read  EXISTS, TTL, PTTL, TYPE, KEYS, SCAN
  op write DEL, UNLINK, PEXPIRE, EXPIREAT, PEXPIREAT, PERSIST, RENAME, COPY
  # Hashes
  op read  HGET, HMGET, HGETALL, HEXISTS, HKEYS, HVALS, HLEN, HSCAN
  op write HSET, HSETNX, HMSET, HDEL, HINCRBY, HINCRBYFLOAT
  # Lists
  op read  LRANGE, LLEN, LINDEX
  op write LPUSH, RPUSH, LPUSHX, RPUSHX, LPOP, RPOP, BLPOP, BRPOP, LSET, LREM, LTRIM, LINSERT, LMOVE, BLMOVE
  # Sets
  op read  SMEMBERS, SISMEMBER, SMISMEMBER, SCARD, SRANDMEMBER, SINTER, SUNION, SDIFF, SSCAN
  op write SADD, SREM, SPOP, SMOVE, SINTERSTORE, SUNIONSTORE, SDIFFSTORE
  # Sorted sets
  op read  ZRANGE, ZREVRANGE, ZRANGEBYSCORE, ZREVRANGEBYSCORE, ZRANGEBYLEX, ZSCORE, ZMSCORE
  op read  ZRANK, ZREVRANK, ZCARD, ZCOUNT, ZSCAN
  op write ZADD, ZREM, ZINCRBY, ZPOPMIN, ZPOPMAX, BZPOPMIN, BZPOPMAX, ZREMRANGEBYSCORE, ZREMRANGEBYRANK
  op write ZUNIONSTORE, ZINTERSTORE, ZRANGESTORE
  # Bitmaps and HyperLogLog
  op read  GETBIT, BITCOUNT, BITPOS, PFCOUNT
  op write SETBIT, BITOP, PFADD, PFMERGE
  # Geo
  op read  GEOSEARCH, GEODIST, GEOPOS, GEOHASH, GEORADIUS, GEORADIUSBYMEMBER
  op write GEOADD, GEOSEARCHSTORE
  # Pub/sub
  op read  SUBSCRIBE, PSUBSCRIBE, UNSUBSCRIBE, PUNSUBSCRIBE, SSUBSCRIBE
  op write PUBLISH, SPUBLISH
  # Streams
  op read  XREAD, XREADGROUP, XRANGE, XREVRANGE, XLEN, XPENDING, XINFO
  op write XADD, XACK, XCLAIM, XAUTOCLAIM, XDEL, XTRIM, XGROUP
  # Transactions and scripts
  op read  MULTI, EXEC, DISCARD, WATCH, UNWATCH, PING
  op write EVAL, EVALSHA, FCALL
  doc "Redis, the in-memory data store, used as a cache."
}

type Valkey extends Redis {
  doc "Valkey, the open source fork of Redis."
}

type KeyDB extends Redis {
  doc "KeyDB, a multithreaded fork of Redis."
}

type Dragonfly extends Redis {
  doc "Dragonfly, an in-memory store compatible with Redis."
}

type Memcached extends Cache {
  op read  GETS
  op write ADD, REPLACE, APPEND, PREPEND, CAS, INCR, DECR, TOUCH, GAT, GATS, FLUSH_ALL
  doc "Memcached, the simple distributed in-memory cache."
}

type Hazelcast extends Cache {
  doc "Hazelcast, the in-memory data grid."
}

type Aerospike extends Cache {
  doc "Aerospike, the key-value store tuned for memory and flash."
}

# Search.

type [Search Engine] extends Data {
  kind search
  op read  Search, Get, KNN
  op write Index, Upsert, Delete
  doc "A full-text search index, whose product does not matter."
}

type Elasticsearch extends [Search Engine] {
  op read  Mget, Count, MultiSearch, Scroll, Explain, _search, _msearch, _count
  op write Bulk, Update, Create, UpdateByQuery, DeleteByQuery, Reindex, Refresh, _bulk, _doc, _update
  doc "Elasticsearch, the distributed search engine on Lucene."
}

type OpenSearch extends Elasticsearch {
  doc "OpenSearch, the open source fork of Elasticsearch."
}

type Solr extends [Search Engine] {
  doc "Apache Solr, the search server on Lucene."
}

type Meilisearch extends [Search Engine] {
  doc "Meilisearch, a fast search engine for search-as-you-type."
}

type Typesense extends [Search Engine] {
  doc "Typesense, an in-memory search engine that tolerates typos."
}

type Algolia extends [Search Engine] {
  doc "Algolia, the hosted search API."
}

# Analytics.

type [Data Warehouse] extends Data {
  kind analytics
  protocol SQL
  op read  SELECT, WITH, EXPLAIN, SHOW
  op write INSERT, UPDATE, DELETE, UPSERT, MERGE, COPY, TRUNCATE, CREATE, DROP
  doc "A column store for analytical SQL over large data, whose product does not matter."
}

type Snowflake extends [Data Warehouse] {
  doc "Snowflake, the cloud data warehouse."
}

type ClickHouse extends [Data Warehouse] {
  doc "ClickHouse, the column-oriented OLAP database."
}

type [Apache Druid] extends [Data Warehouse] {
  doc "Apache Druid, the real-time analytics database."
}

type [Apache Pinot] extends [Data Warehouse] {
  doc "Apache Pinot, the real-time OLAP store for user-facing analytics."
}

type Databricks extends [Data Warehouse] {
  doc "Databricks, the lakehouse platform on Spark."
}

abstract type [Time Series Store] extends Data {
  kind analytics
  op read  QUERY, SELECT
  op write INSERT
  doc "A database of timestamped measurements, queried over time ranges."
}

type InfluxDB extends [Time Series Store] {
  doc "InfluxDB, the time series database."
}

type Prometheus extends [Time Series Store] {
  doc "Prometheus, the monitoring system and its time series store."
}

# Files and objects.

type [Object Storage] extends Data {
  kind storage
  protocol HTTP
  op read  GET, HEAD, LIST
  op write PUT, DELETE, UPLOAD
  doc "A bucket of objects (files) by key, whose product does not matter."
}

type MinIO extends [AWS S3] {
  doc "MinIO, the self-hosted object storage with the S3 API."
}

type Ceph extends [Object Storage] {
  doc "Ceph, the distributed object, block and file storage."
}

abstract type [Shared File System] extends Data {
  kind storage
  op read  OPEN, LIST
  op write APPEND
  doc "A file system many machines mount at once."
}

type HDFS extends [Shared File System] {
  doc "HDFS, the Hadoop distributed file system."
}

abstract type [Block Storage] extends Data {
  kind storage
  doc "A disk attached to one machine."
}
`},{path:`stdlib/edge.proschi`,source:`# Proschi standard library: the edge, between the clients and the services.
# The rules are in core.proschi.

abstract type Edge {
  kind edge
  doc "What a request passes through before it reaches a service: DNS, a CDN, a load balancer or a gateway."
}

abstract type [HTTP Edge] extends Edge {
  protocol HTTP
  op read  GET, HEAD, OPTIONS, TRACE, CONNECT
  op write POST, PUT, PATCH, DELETE
  status 100, 101, 102, 103
  status 200, 201, 202, 203, 204, 205, 206, 207, 208, 226
  status 300, 301, 302, 303, 304, 307, 308
  status 400, 401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414, 415, 416, 417, 418
  status 421, 422, 423, 424, 425, 426, 428, 429, 431, 451
  status 500, 501, 502, 503, 504, 505, 506, 507, 508, 510, 511
  header Accept, Accept-Encoding, Accept-Language, Accept-Ranges, Age, Allow, Authorization
  header Cache-Control, Connection, Content-Disposition, Content-Encoding, Content-Language
  header Content-Length, Content-Range, Content-Type, Cookie, Date, ETag, Expires, Host
  header If-Match, If-Modified-Since, If-None-Match, If-Range, If-Unmodified-Since, Last-Modified
  header Link, Location, Origin, Range, Referer, Retry-After, Server, Set-Cookie, User-Agent, Vary
  header Upgrade, WWW-Authenticate, Proxy-Authorization, Strict-Transport-Security, Content-Security-Policy
  header Access-Control-Allow-Origin, Access-Control-Allow-Methods, Access-Control-Allow-Headers
  header Access-Control-Allow-Credentials, Access-Control-Max-Age, Access-Control-Request-Method
  header Forwarded, X-Forwarded-For, X-Forwarded-Host, X-Forwarded-Proto, X-Real-IP
  header X-Request-Id, X-Correlation-Id, Traceparent, Tracestate, Idempotency-Key
  header X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset
  header X-API-Key, X-Content-Type-Options, X-Frame-Options, Sec-WebSocket-Key, Sec-WebSocket-Accept, Sec-WebSocket-Protocol
  doc "An edge component that takes HTTP requests and passes them on."
}

type DNS extends Edge {
  kind dns
  protocol DNS
  op read  QUERY, RESOLVE
  op write UPDATE
  doc "A DNS service: turns a host name into the addresses to connect to."
}

type CDN extends [HTTP Edge] {
  kind cdn
  op write PURGE
  doc "A content delivery network: caches responses at edge locations near the users."
}

type [Load Balancer] extends [HTTP Edge] {
  kind loadbalancer
  doc "Spreads requests over the replicas behind it and stops sending to unhealthy ones."
}

type [API Gateway] extends [HTTP Edge] {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  kind gateway
  doc "One entry point for an API: routing, authentication and rate limits before the services."
}

type WAF extends [HTTP Edge] {
  doc "A web application firewall: blocks malicious requests at the edge."
}

# Products.

type Fastly extends CDN {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  doc "Fastly, the programmable CDN."
}

type Akamai extends CDN {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  doc "Akamai, the CDN and edge security platform."
}

type nginx extends [Load Balancer] {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  doc "nginx, the web server used as a reverse proxy and load balancer."
}

type Envoy extends [Load Balancer] {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  doc "Envoy, the L7 proxy behind most service meshes."
}

type HAProxy extends [Load Balancer] {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  doc "HAProxy, the TCP and HTTP load balancer."
}

type Traefik extends [Load Balancer] {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  doc "Traefik, the reverse proxy that configures itself from containers."
}

type [Kubernetes Ingress] extends [Load Balancer] {
  op forward MESSAGE # a WebSocket frame, read or written by whoever handles it
  doc "A Kubernetes ingress controller: routes outside HTTP traffic to the cluster's services."
}

type Kong extends [API Gateway] {
  doc "Kong, the open source API gateway built on nginx."
}

type [Spring Cloud Gateway] extends [API Gateway] {
  doc "Spring Cloud Gateway, an API gateway for Spring services."
}
`},{path:`stdlib/external.proschi`,source:`# Proschi standard library: systems you call but do not run. The rules are in
# core.proschi.

abstract type External {
  kind external
  protocol HTTP
  op read  GET, HEAD, OPTIONS, TRACE, CONNECT
  op write POST, PUT, PATCH, DELETE
  status 100, 101, 102, 103
  status 200, 201, 202, 203, 204, 205, 206, 207, 208, 226
  status 300, 301, 302, 303, 304, 307, 308
  status 400, 401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414, 415, 416, 417, 418
  status 421, 422, 423, 424, 425, 426, 428, 429, 431, 451
  status 500, 501, 502, 503, 504, 505, 506, 507, 508, 510, 511
  header Accept, Accept-Encoding, Accept-Language, Accept-Ranges, Age, Allow, Authorization
  header Cache-Control, Connection, Content-Disposition, Content-Encoding, Content-Language
  header Content-Length, Content-Range, Content-Type, Cookie, Date, ETag, Expires, Host
  header If-Match, If-Modified-Since, If-None-Match, If-Range, If-Unmodified-Since, Last-Modified
  header Link, Location, Origin, Range, Referer, Retry-After, Server, Set-Cookie, User-Agent, Vary
  header Upgrade, WWW-Authenticate, Proxy-Authorization, Strict-Transport-Security, Content-Security-Policy
  header Access-Control-Allow-Origin, Access-Control-Allow-Methods, Access-Control-Allow-Headers
  header Access-Control-Allow-Credentials, Access-Control-Max-Age, Access-Control-Request-Method
  header Forwarded, X-Forwarded-For, X-Forwarded-Host, X-Forwarded-Proto, X-Real-IP
  header X-Request-Id, X-Correlation-Id, Traceparent, Tracestate, Idempotency-Key
  header X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset
  header X-API-Key, X-Content-Type-Options, X-Frame-Options, Sec-WebSocket-Key, Sec-WebSocket-Accept, Sec-WebSocket-Protocol
  doc "A system run by someone else that the design calls over its API."
}

type [Third Party API] extends External {
  op write SEND, NOTIFY
  doc "Another company's API, whose product does not matter."
}

type [Payment Gateway] extends External {
  op read  RETRIEVE
  op write CHARGE, AUTHORIZE, CAPTURE, REFUND, VOID, PAYOUT
  doc "A payment provider: authorizes, captures and refunds card payments."
}

type Stripe extends [Payment Gateway] {
  doc "Stripe, the payments API."
}

type PayPal extends [Payment Gateway] {
  doc "PayPal, the online payments service."
}

type Adyen extends [Payment Gateway] {
  doc "Adyen, the payments platform for cards and local payment methods."
}

type Braintree extends [Payment Gateway] {
  doc "Braintree, PayPal's payments API for cards and wallets."
}

type [Auth Service] extends External {
  op read  VALIDATE, VERIFY, INTROSPECT, USERINFO, JWKS
  op write LOGIN, LOGOUT, TOKEN, REFRESH, REVOKE, REGISTER
  doc "An identity provider: signs users in and issues and checks their tokens."
}

type Auth0 extends [Auth Service] {
  doc "Auth0, the hosted identity provider."
}

type Okta extends [Auth Service] {
  doc "Okta, the identity and single sign-on provider."
}

abstract type Notifier extends External {
  op write SEND, NOTIFY
  doc "A provider that delivers messages to people: email, SMS or push notifications."
}

type [Email Service] extends Notifier {
  doc "An email provider that sends the design's emails."
}

type SendGrid extends [Email Service] {
  doc "SendGrid, Twilio's email API."
}

type Mailgun extends [Email Service] {
  doc "Mailgun, the email API."
}

type [SMS Service] extends Notifier {
  doc "An SMS provider that sends text messages."
}

type Twilio extends [SMS Service] {
  doc "Twilio, the API for SMS, voice and messaging."
}

type [Push Service] extends Notifier {
  doc "A push notification provider that delivers to phones."
}

type APNs extends [Push Service] {
  doc "Apple Push Notification service, which delivers push notifications to Apple devices."
}

type FCM extends [Push Service] {
  doc "Firebase Cloud Messaging, which delivers push notifications to Android, iOS and the web."
}

type [Analytics Service] extends External {
  op write TRACK, IDENTIFY, PAGE, SCREEN, ALIAS
  doc "A product analytics provider that receives usage events."
}

type [Google Maps] extends External {
  op read  GEOCODE, DIRECTIONS, DISTANCE, PLACES, ROUTES, TILES
  doc "Google Maps Platform: geocoding, directions, distances and map tiles."
}

type OpenAI extends External {
  op read  COMPLETE, CHAT, EMBED, MODERATE, TRANSCRIBE
  doc "OpenAI's API for language models and embeddings."
}
`},{path:`stdlib/messaging.proschi`,source:`# Proschi standard library: queues and brokers, which take a message and
# hand it on later. The rules are in core.proschi.

abstract type Messaging {
  op read  RECEIVE, SUBSCRIBE, UNSUBSCRIBE, READ
  op write SEND, PUBLISH, EMIT, ENQUEUE, WRITE, ACK, NACK
  doc "A component that takes a message and hands it on later: a queue or a broker."
}

type [Message Queue] extends Messaging {
  kind queue
  op read  DEQUEUE, PEEK, POLL
  doc "A queue of jobs: each message goes to one consumer, which deletes it when done."
}

type [Message Broker] extends Messaging {
  kind broker
  op read  CONSUME, FETCH
  op write PRODUCE
  doc "A broker of topics or streams: every subscriber gets each message, and the log can be replayed."
}

type SQS extends [Message Queue] {
  op read  ReceiveMessage, GetQueueAttributes, GetQueueUrl, ListQueues
  op write SendMessage, SendMessageBatch, DeleteMessage, DeleteMessageBatch
  op write ChangeMessageVisibility, ChangeMessageVisibilityBatch, PurgeQueue
  op write CreateQueue, DeleteQueue, SetQueueAttributes
  doc "SQS, the managed message queue of AWS."
}

type [Redis Queue] extends [Message Queue] {
  protocol RESP
  op read  XREAD, XREADGROUP, XRANGE, XLEN, XPENDING, LRANGE, LLEN, PSUBSCRIBE
  op write XADD, XACK, XCLAIM, XAUTOCLAIM, XDEL, XTRIM, XGROUP, LPUSH, RPUSH, LPOP, RPOP, BLPOP, BRPOP, LMOVE, BLMOVE
  doc "A queue on Redis: a list, a stream or pub/sub channels."
}

type ZeroMQ extends [Message Queue] {
  op read  RECV
  doc "ZeroMQ, the brokerless messaging library of sockets."
}

type Kafka extends [Message Broker] {
  op read  Poll, OffsetFetch, ListOffsets, Metadata, AddPartitionsToTxn, EndTxn
  op write Commit, OffsetCommit, DeleteRecords
  op write CreateTopics, DeleteTopics, CreatePartitions
  doc "Apache Kafka, the distributed log of partitioned topics."
}

type Redpanda extends Kafka {
  doc "Redpanda, a Kafka-compatible streaming platform written in C++."
}

type RabbitMQ extends [Message Broker] {
  protocol AMQP
  op read  BasicGet, BasicConsume
  op write BasicPublish, BasicAck, BasicNack, BasicReject, QueueDeclare, ExchangeDeclare, QueueBind, QueuePurge
  doc "RabbitMQ, the AMQP broker of exchanges and queues."
}

type NATS extends [Message Broker] {
  op read  REQUEST, SUB
  op write PUB, REPLY
  doc "NATS, the lightweight messaging system, with JetStream for persistence."
}

type [Apache Pulsar] extends [Message Broker] {
  doc "Apache Pulsar, the broker of topics with tiered storage."
}

type ActiveMQ extends [Message Broker] {
  doc "Apache ActiveMQ, the JMS message broker."
}
`}],j;function me(e){if(!j){let t=pe.map(({source:t,path:n})=>e(t,n)),n=d(t.flatMap(e=>e.decls.map(e=>({...e,builtin:!0}))));j={...n,diagnostics:[...t.flatMap(e=>e.diagnostics),...n.diagnostics]}}return j}function he(e,t){let n=[e,...e.parents.flatMap(e=>t.get(f(e))??[])],r=new Set,i=[];return n.forEach((e,t)=>{let a=n[t+1];for(let t of e.ops){let e=t.name.toLowerCase();r.has(e)||a?.ops.some(t=>t.name.toLowerCase()===e)||(r.add(e),i.push(t.name))}}),i}function ge(e,t){let n=t.trimStart().replace(/^"/,``).toLowerCase(),r;for(let t of e.ops){let e=t.name.toLowerCase();n.startsWith(e)&&!/[A-Za-z0-9_]/.test(n.charAt(e.length))&&(!r||t.name.length>r.name.length)&&(r=t)}return r}function _e(e){return/^\s*"?([A-Za-z_][A-Za-z0-9_]*)/.exec(e)?.[1]}function ve(e,t){let n=t.toLowerCase(),r,i=Math.max(1,Math.floor(n.length/3))+1;for(let t of e.ops){let e=l(n,t.name.toLowerCase());e<i&&([r,i]=[t.name,e])}return r}function ye(e,t){let n=t.toLowerCase();return e.headers.find(e=>e.toLowerCase()===n)}function be(e,t){let n=t.toLowerCase(),r,i=Math.max(1,Math.floor(n.length/3))+1;for(let t of e.headers){let e=l(n,t.toLowerCase());e<i&&([r,i]=[t,e])}return r}var M={rps:`rps`,readRps:`rps`,writeRps:`rps`,latencyMs:`ms`,availability:`%`,costUsd:`usd/month`,bandwidthMBps:`MBps`,egressUsdPerGb:`usd/GB`},N={durable:[`true`,`false`],consistency:[`strong`,`eventual`],writeScaling:[`replicas`,`shards`]},P=`kind, protocol, op, status, header, icon, doc or a profile number (rps, readRps, writeRps, writeScaling, latencyMs, availability, costUsd, durable, consistency, bandwidthMBps, egressUsdPerGb)`,xe=/^[A-Za-z0-9!#$%&'*+.^_`|~-]+$/,F=[`GET`,`POST`,`PUT`,`PATCH`,`DELETE`,`HEAD`,`OPTIONS`],I=`Rectangle`,L=`Logical Group`,Se=`Service`,Ce=`a rate, p99, latency or availability, e.g. capacity { 2k rps p99 150ms availability 99.95% }`,we=[`down`,`right`,`up`,`left`],R=/^x(\d+)$/,z=/^x(\d+(?:\.\d+)?)$/,Te={p50:50,p90:90,p95:95,p99:99,p999:99.9},Ee=[`key`,`index`,`unique`,`optional`],De={rps:`a rate, e.g. 100k rps, 6k rpm or 1m rpd`,ms:`a duration, e.g. 50ms or 1.5s`,"%":`a percentage, e.g. 99.9%`,"usd/month":`a monthly cost, e.g. 400 usd/month`,MBps:`a bandwidth, e.g. 500 MB/s or 1 GB/s`,"usd/GB":`a price per gigabyte, e.g. 0.05 usd/GB`},B=`a rate, reads, writes, shards, size, latency, availability, cost, durable or volatile, consistency, bandwidth, egress, timeout, hit, errors, retries or drain`,V=5,H=`Expected an assertion: "Use case" calls <node>, "Use case" writes <node> before responding, <node> calls <node>, no path from <node> to <node>, <node> has replicas >= 2, …`,Oe=`calls, uses, sends header, every scenario calls, never calls, never waits for, writes, responds, starts at, has scenario or handles failure of`,U={client:`Actor`,edge:`WAF`,cdn:`CDN`,loadbalancer:`Load Balancer`,gateway:`API Gateway`,dns:`DNS`,service:`Service`,function:`Function`,cache:`Cache`,database:`Database`,search:`Search Engine`,analytics:`Data Warehouse`,queue:`Message Queue`,broker:`Message Broker`,storage:`Object Storage`,external:`Third Party API`,other:`Note`};function ke(e,t,n){let r=`simulated as a generic ${t}${n===U[t]?``:`, like [${U[t]}]`}`;return n?`Unknown tech stack '${e}'. Did you mean '${n}'? Until then it is ${r}`:`Unknown tech stack '${e}'; ${r}`}function Ae(e,t={}){return new G(e,t).run()}function je(e,t){return new G(e,{path:t},{chain:[t],teamFiles:new Map}).readTypes()}function W(){return me(je).table}var G=class l{lines;file;stack=[];diagnostics=[];warned=new Set;nodes=new Map;edges=[];edgeCount=new Map;useCases=[];references=[];imports=[];included=new Set;chain;fileOrder;rootFile;teamFiles;systems=[];systemById=new Map;connected=new Set;title;summary;traffic=[];requirements=[];capacity=[];entities=[];decisions=[];tests=[];whatifs=[];constants=new Map;blocks=[];legend=[];layout={};layoutLocs={};tagRefs=[];deferred=[];built=[];options;typeDecls=[];techRefs=[];typeTable=new Map;types=[];constructor(e,t,n){this.options=t,this.lines=e.split(`
`),this.chain=n?n.chain:[t.path],this.teamFiles=n?.teamFiles??new Map,n&&(this.rootFile=this.file=t.path),this.fileOrder=new Map([[this.rootFile,0]]),t.path!==void 0&&this.included.add(t.path)}run(){this.parseFile(),this.resolveTypes(),this.resolvePorts(),this.createImplicitNodes(),this.resolveTags();for(let e of this.edges)this.connected.add(`${e.source}|${e.target}`).add(`${e.target}|${e.source}`);let e=this.useCases.map(({useCase:e,body:t})=>this.buildUseCase(e,t)),t=e.flatMap(e=>e.endpoint?[e.endpoint]:[]);for(let n of e)n.endpoint&&(n.endpointGroup=de(n.endpoint,t));this.built=e;for(let e of this.deferred)e();let n={title:this.title,nodes:[...this.nodes.values()],edges:this.edges,useCases:e,...this.summary===void 0?{}:{summary:this.summary},...this.traffic.length?{traffic:this.traffic}:{},...this.requirements.length?{requirements:this.requirements}:{},...this.capacity.length?{capacity:this.capacity}:{},...this.entities.length?{entities:this.entities}:{},...this.decisions.length?{decisions:this.decisions}:{},...this.tests.length?{tests:this.tests}:{},...this.legend.length?{legend:this.legend}:{},...Object.keys(this.layout).length?{layout:this.layout}:{},...this.systems.length?{systems:this.systems}:{},...this.whatifs.length?{whatifs:this.whatifs}:{},...this.constants.size?{constants:[...this.constants.values()]}:{},...this.types.length?{types:this.types}:{}},r=e=>this.fileOrder.get(e.file)??0;return this.diagnostics.sort((e,t)=>r(e)-r(t)||e.line-t.line||e.col-t.col),{diagram:n,diagnostics:this.diagnostics,...this.imports.length?{imports:this.imports}:{},...this.blocks.length?{blocks:this.blocks}:{}}}readTypes(){return this.parseFile(),{decls:this.typeDecls,diagnostics:this.diagnostics}}parseFile(){this.lines.forEach((e,t)=>{let{tokens:n,diagnostics:r}=S(e,t+1);Pe(n)&&r.length===0&&this.defineConstant(n,t+1)});for(let e=0;e<this.lines.length;e++)e=this.parseLine(e);for(let e of this.stack){let t=e.kind===`group`?`group '${e.id}'`:e.kind===`usecase`?`usecase '${e.useCase.name}'`:e.kind===`alt`?`alt '${e.name}'`:e.kind===`par`?`par block`:e.kind===`system`?`system '${e.system.id}'`:e.kind===`stub`?`the capacity of system '${e.system.id}'`:e.kind===`type`?`type '${e.decl.name}'`:Ie(e);this.error(`Missing } to close ${t}`,e.loc),e.kind===`system`&&this.finishSystem(e)}}parseLine(e){let t=e+1,n=this.top();if(n?.kind===`type`&&/^\s*header(\s|$)/.test(this.lines[e]))return n.discard||this.parseHeaders(n.decl,this.lines[e],t),e;let{tokens:r,diagnostics:i}=S(this.lines[e],t),a=T(r);if(this.diagnostics.push(...i.map(e=>({...e,...this.fileField()}))),a.length===0||i.some(e=>e.severity===`error`))return e;let[o,s,c]=a,l=e=>this.locOf(e,t),u=this.top();if(Pe(a)&&(u?.kind!==`section`||u.skipped===void 0))return u&&this.error(`Define constants at the top level, not inside a block`,l(o)),e;if(u?.kind===`section`){if(u.skipped!==void 0){let n=a[a.length-1].kind===`lbrace`;return o.kind===`rbrace`?u.nested?u.nested+=n?0:-1:(this.stack.pop(),s?.kind===`ident`&&s.value===`alt`?this.parseAlt(a.slice(1),t):s&&this.error(`Unexpected input after }`,l(s))):u.nested=(u.nested??0)+ +!!n,e}return o.kind===`rbrace`?(this.stack.pop(),u.discard||this.closeSection(u),!u.discard&&this.file===this.rootFile&&this.blocks.push({kind:u.section,start:u.loc.line,end:t}),s&&this.error(`Unexpected input after }`,l(s))):u.discard||this.parseSectionLine(u,a,t),e}if(u?.kind===`system`||u?.kind===`stub`)return this.parseSystemLine(u,a,t),e;if(u?.kind===`type`)return o.kind===`rbrace`?(this.stack.pop(),s&&this.error(`Unexpected input after }`,l(s))):u.discard||this.parseTypeLine(u.decl,a,t),e;if(o.kind===`rbrace`)return this.stack.length===0?this.error(`Unmatched }`,l(o)):this.closeFrame(),s?.kind===`ident`&&s.value===`alt`?this.parseAlt(a.slice(1),t):s&&this.error(`Unexpected input after }`,l(s)),e;if(o.kind===`ident`&&s?.kind===`arrow`)return this.parseConnection(a,e);if(o.kind!==`ident`)return this.error(`Expected a node, connection, group or usecase`,l(o)),e;switch(o.value){case`title`:this.parseTitle(a,t);break;case`group`:this.parseGroup(a,t);break;case`system`:s?.kind===`ident`&&a[a.length-1].kind===`lbrace`?this.parseSystem(a,t):this.parseNode(a,t);break;case`usecase`:this.parseUseCase(a,t);break;case`type`:J(a,1)?this.parseType(a,1,t):this.parseNode(a,t);break;case`abstract`:Y(s,`type`)&&J(a,2)?this.parseType(a,2,t):this.parseNode(a,t);break;case`par`:this.parsePar(a,t);break;case`alt`:this.parseAlt(a,t);break;case`import`:this.parseImport(a,t);break;case`traffic`:case`requirements`:case`capacity`:case`legend`:s?.kind===`lbrace`?this.openSection(o.value,a,t):this.parseNode(a,t);break;case`entity`:s?.kind===`ident`&&s.value!==`pos`&&!R.test(s.value)?this.parseEntity(a,t):this.parseNode(a,t);break;case`decision`:s?.kind===`string`&&(c?.kind===`lbrace`||c?.kind===`ident`&&c.value!==`pos`&&!R.test(c.value))?this.parseDecision(a,t):this.parseNode(a,t);break;case`test`:s?.kind===`string`&&a[a.length-1].kind===`lbrace`?this.parseTest(a,t):this.parseNode(a,t);break;case`whatif`:s?.kind===`string`&&a[a.length-1].kind===`lbrace`?this.parseWhatIf(a,t):this.parseNode(a,t);break;case`direction`:this.isHint(a)?this.parseDirection(a,t):this.parseNode(a,t);break;case`layout`:this.isHint(a)?this.parseLayoutMode(a,t):this.parseNode(a,t);break;default:this.parseNode(a,t)}return e}parseTitle(e,t){let n=e[1];if(!n||n.kind!==`string`&&n.kind!==`ident`){this.error(`Expected a title, e.g. title "My System"`,this.locOf(e[0],t));return}let r=e[2]?.kind===`string`?e[2]:void 0;this.file===this.rootFile&&(this.title=n.value,r&&(this.summary=r.value)),this.expectEnd(e,r?3:2,t)}isHint(e){let t=e[1];return e.length===2&&t.kind===`ident`&&![`pos`,`critical`,`color`,`rank`].includes(t.value)&&!R.test(t.value)}parseDirection(e,t){let[n,r]=e,i=this.locOf(r,t);if(!we.includes(r.value)){this.error(`Unknown direction '${r.value}'; use direction down, right, up or left`,i);return}let a=r.value,o=this.top();if(o?.kind===`group`){let e=this.nodes.get(o.id);if(!e||e.loc!==o.loc)return;e.direction?this.warning(`Group '${e.id}' already has direction ${e.direction}; this one is ignored`,this.locOf(n,t)):e.direction=a}else o?this.error(`direction is only allowed at the top level or inside a group`,this.locOf(n,t)):this.file===this.rootFile&&(this.layoutLocs.direction?this.warning(`direction is already set ${this.where(this.layoutLocs.direction,i)}; this one is ignored`,this.locOf(n,t)):(this.layout.direction=a,this.layoutLocs.direction=i))}parseLayoutMode(e,t){let[n,r]=e,i=this.locOf(r,t);r.value===`ordered`?this.top()?this.error(`layout ordered applies to the whole diagram; write it at the top level`,this.locOf(n,t)):this.file===this.rootFile&&(this.layoutLocs.ordered?this.warning(`layout ordered is already set ${this.where(this.layoutLocs.ordered,i)}`,this.locOf(n,t)):(this.layout.ordered=!0,this.layoutLocs.ordered=i)):this.error(`Unknown layout mode '${r.value}'; the only one is layout ordered`,i)}readRank(e,t,n,r){let i=e[t];if(!Y(i,`rank`))return 0;let a=e[t+1],o=`a layer number from 0 (rank 0, rank 1, …), rank first or rank last`;if(r.rank!==void 0){this.error(`A node takes one rank; rank ${r.rank} is already set`,this.locOf(i,n));return}if(a?.kind===`number`&&/^\d+$/.test(a.value))return r.rank=Number(a.value),2;if(a?.kind===`ident`&&(a.value===`first`||a.value===`last`))return r.rank=a.value,2;let s=a?.kind===`number`||a?.kind===`quantity`;this.error(s?`'${a.value}' is not a layer number; use ${o}`:`Expected ${o} after rank`,this.locOf(a??i,n))}parseImport(e,t){let n=e[0];if(this.stack.length>0){this.error(`import is only allowed at the top level`,this.locOf(n,t));return}let r=e[1];if(r?.kind!==`string`||!r.value.trim()){this.error(`Expected a file path, e.g. import "infra.proschi"`,this.locOf(r??n,t));return}this.expectEnd(e,2,t);let i=r.value,a=this.locOf(r,t),o={path:i,loc:a};this.imports.push(o);let{resolve:s}=this.options;if(!s){this.warning(`Imports are not resolved in this context; '${i}' was not loaded`,a);return}let c=this.resolveFile(i,a);if(!c)return;o.resolved=c.path;let l=this.chain.indexOf(c.path);if(l!==-1){let e=[...this.chain.slice(l),c.path].map(e=>X(e??``));this.error(`Import cycle: ${e.join(` → `)}`,a);return}if(this.included.has(c.path))return;this.included.add(c.path),this.fileOrder.set(c.path,this.fileOrder.size);let u={lines:this.lines,file:this.file,stack:this.stack};this.lines=c.source.split(`
`),this.file=c.path,this.stack=[],this.chain.push(c.path),this.parseFile(),this.chain.pop(),{lines:this.lines,file:this.file,stack:this.stack}=u}resolveFile(e,t){let n;try{n=this.options.resolve?.(e,this.file??this.options.path)}catch(e){if(e instanceof Error&&e.name===`ImportError`){this.error(e.message,t);return}n=void 0}return n||this.error(`Cannot find '${e}'`,t),n}parseGroup(e,t){let r=e[0],i=this.top();if(i&&i.kind!==`group`){this.error(`Groups cannot be declared inside a usecase`,this.locOf(r,t));return}let a=e[1];if(a?.kind!==`ident`){this.error(`Expected a group id, e.g. group vpc "AWS VPC" {`,this.locOf(r,t));return}let o=2,s=a.value,c=L;if(e[o]?.kind===`string`&&(s=e[o++].value),e[o]?.kind===`tech`){let r=e[o++],i=n(r.value);i?.type===`group`?c=i.techStack:this.warning(`'${r.value}' is not a group style; using ${L}`,this.locOf(r,t))}let l,u={},d={};for(;o<e.length&&e[o].kind!==`lbrace`;){let n=this.readRank(e,o,t,d);if(n===void 0)return;if(n){o+=n;continue}if(e[o].kind===`ident`&&e[o].value===`pos`){let[n,r,i]=[e[o+1],e[o+2],e[o+3]];if(n?.kind!==`number`||r?.kind!==`comma`||i?.kind!==`number`){this.error(`Expected pos x,y`,this.locOf(e[o],t));return}l={x:Number(n.value),y:Number(i.value)},o+=4;continue}let r=this.readStylePart(e,o,t,u,!1);if(r===void 0)return;if(r===0)break;o+=r}if(e[o]?.kind!==`lbrace`){this.error(`Expected { after group header`,this.locOf(e[o]??e[o-1],t));return}this.expectEnd(e,o+1,t);let f=this.locOf(a,t),p={id:a.value,kind:`group`,name:s,type:`group`,techStack:c,parent:this.currentGroup(),position:l,loc:f};d.rank!==void 0&&(p.rank=d.rank),this.applyStyle(p,u),this.addNode(p),this.stack.push({kind:`group`,id:a.value,loc:f})}parseSystem(e,t){let[n,r]=e,i=this.top();if(i&&i.kind!==`group`){this.error(`A system is declared at the top level or inside a group`,this.locOf(n,t)),this.skipSection(`test`,e,t);return}let a=this.locOf(r,t),o={id:r.value,kind:`system`,name:r.value,type:`service`,techStack:Se,parent:this.currentGroup(),loc:a},s={},c=!1,l=2;for(;l<e.length-1;){let n=e[l],r=this.readStylePart(e,l,t,s,!1),i=r===0?this.readRank(e,l,t,o):r;if(i===void 0)return this.skipSection(`test`,e,t);if(i>0)l+=i;else{if(n.kind===`string`&&!c)o.name=n.value,c=!0;else if(n.kind===`string`&&o.description===void 0)o.description=n.value;else if(n.kind===`team`)o.ownerTeam=n.value;else if(Y(n,`pos`)){let[r,i,a]=[e[l+1],e[l+2],e[l+3]];if(r?.kind!==`number`||i?.kind!==`comma`||a?.kind!==`number`)return this.error(`Expected pos x,y`,this.locOf(n,t)),this.skipSection(`test`,e,t);o.position={x:Number(r.value),y:Number(a.value)},l+=3}else return this.error(`Unexpected ${$(n)} in system header; write system id "Name" @Team {`,this.locOf(n,t)),this.skipSection(`test`,e,t);l++}}this.applyStyle(o,s);let u={id:o.id,entries:[],loc:a};this.nodes.has(o.id)||(this.systems.push(u),this.systemById.set(u.id,u)),this.addNode(o),this.stack.push({kind:`system`,system:u,useCaseLocs:new Map,loc:a})}parseSystemLine(e,t,n){let[r,i]=t,{system:a}=e;if(r.kind===`rbrace`)this.stack.pop(),e.kind===`system`&&this.finishSystem(e),i&&this.error(`Unexpected input after }`,this.locOf(i,n));else if(e.kind===`stub`)this.readStub(a.stub,t,0,t.length,n);else if(Y(r,`from`)){if(i?.kind!==`string`||!i.value.trim()){this.error(`Expected the team file, e.g. from "teams/orders.proschi"`,this.locOf(i??r,n));return}if(a.from!==void 0){this.error(`System '${a.id}' already has from "${a.from}"`,this.locOf(r,n));return}this.expectEnd(t,2,n),a.from=i.value,e.fromLoc=this.locOf(i,n)}else{if(Y(r,`expose`))return this.parseExpose(e,t,n);if(Y(r,`capacity`)&&i?.kind===`lbrace`){let e=t[t.length-1].kind!==`rbrace`;if(a.stub){this.error(`System '${a.id}' already has a capacity`,this.locOf(r,n)),e&&this.stack.push({kind:`section`,section:`capacity`,discard:!0,loc:this.locOf(r,n)});return}let i={loc:this.lineLoc(t,n)};a.stub=i,this.readStub(i,t,2,e?t.length:t.length-1,n),e&&this.stack.push({kind:`stub`,system:a,loc:this.locOf(r,n)})}else this.error(`Inside a system, write from "file", expose <id> "Name" -> "Use case" or capacity { … }`,this.locOf(r,n)),t[t.length-1].kind===`lbrace`&&this.stack.push({kind:`section`,section:`test`,discard:!0,loc:this.locOf(r,n)})}}parseExpose(e,t,n){let[r,i]=t;if(i?.kind!==`ident`){this.error(`Expected an entry point id, e.g. expose api "Orders API" -> "Place order"`,this.locOf(i??r,n));return}let a={id:i.value,name:i.value,loc:this.locOf(i,n)},o=2;if(t[o]?.kind===`string`&&(a.name=t[o++].value),t[o]?.kind===`arrow`){let r=t[o+1];if(t[o].value!==`->`||r?.kind!==`string`&&r?.kind!==`ident`){this.error(`Expected -> "Use case" after the entry point`,this.locOf(r??t[o],n));return}a.useCase=r.value,e.useCaseLocs.set(a,this.locOf(r,n)),o+=2}this.expectEnd(t,o,n)&&(e.system.entries.some(e=>e.id===a.id)?this.error(`System '${e.system.id}' already exposes '${a.id}'`,a.loc):e.system.entries.push(a))}readStub(e,t,n,r,i){for(let a=n;a<r;){let n=t[a];if(n.kind===`quantity`||n.kind===`number`||K(n)){let t=this.quantityOf(n,`rps`,n,i);if(t===void 0)return;e.rps=t,a++}else if(Y(n,`p99`)||Y(n,`latency`)||Y(n,`availability`)){let o=this.quantityOf(a+1<r?t[a+1]:void 0,n.value===`availability`?`%`:`ms`,n,i);if(o===void 0)return;n.value===`p99`?e.p99Ms=o:n.value===`latency`?e.latencyMs=o:e.availability=o,a+=2}else{this.error(`Expected ${Ce}`,this.locOf(n,i));return}}}finishSystem(e){let{system:t}=e;if(t.from!==void 0){let n=this.loadTeam(t.from,e.fromLoc??t.loc);n&&(t.resolved=n.path,t.diagram=n.diagram),t.stub&&(this.warning(`System '${t.id}' has a from file, which sets its contract; this capacity is ignored`,t.stub.loc),n&&delete t.stub)}else t.stub||this.warning(`System '${t.id}' has no from "file" and no capacity { … }; it is drawn but not simulated`,t.loc);let n=t.diagram;if(!n)return;let r=X(t.resolved??``);for(let i of t.entries){let t=i.useCase;if(t!==void 0){let a=Ne(n,t);if(a)i.useCaseId=a.id;else{let a=n.useCases.find(e=>m(e.name.toLowerCase(),t.toLowerCase())<=Math.max(1,Math.floor(t.length/4))),o=n.useCases.map(e=>`"${e.name}"`).join(`, `),s=a?` Did you mean "${a.name}"?`:o?` Its use cases are ${o}`:``;this.error(`${r} has no use case "${t}".${s}`,e.useCaseLocs.get(i)??i.loc)}}else n.useCases.length===1?i.useCaseId=n.useCases[0].id:n.useCases.length===0?this.error(`${r} has no use case for '${i.id}' to enter`,i.loc):this.error(`Say which use case '${i.id}' enters, e.g. expose ${i.id} -> "${n.useCases[0].name}"`,i.loc)}t.entries.length===0&&this.warning(`System '${t.id}' exposes no entry point; add expose <id> -> "Use case" so others can call it`,t.loc)}loadTeam(e,t){if(!this.options.resolve){this.warning(`Files are not resolved in this context; '${e}' was not loaded`,t);return}let n=this.resolveFile(e,t);if(!n)return;let r=this.chain.indexOf(n.path);if(r!==-1){let e=[...this.chain.slice(r),n.path].map(e=>X(e??``));this.error(`System cycle: ${e.join(` → `)}`,t);return}let i=this.teamFiles.get(n.path);if(!i){let e={chain:[...this.chain,n.path],teamFiles:this.teamFiles};i=new l(n.source,{path:n.path,resolve:this.options.resolve,...this.options.strictOps?{strictOps:!0}:{}},e).run(),this.teamFiles.set(n.path,i);for(let e of i.diagnostics)this.fileOrder.has(e.file)||this.fileOrder.set(e.file,this.fileOrder.size),this.diagnostics.push(e)}return{path:n.path,diagram:i.diagram}}resolvePorts(){for(let e of this.references){let t=e.id.indexOf(`.`);if(t===-1)continue;let n=e.id.slice(0,t),r=e.id.slice(t+1),i=this.systemById.get(n);i?i.entries.some(e=>e.id===r)||this.error(this.unexposedMessage(i,r),e.loc):e.edgeTarget?(e.edgeTarget.tag=r,this.tagRefs.push({tag:r,loc:{...e.loc,col:e.loc.col+t,length:e.loc.length-t},target:e.edgeTarget})):this.error(`'${n}' is not a system, so '${e.id}' names nothing; write ${n}, or declare system ${n} { … }`,e.loc),e.id=n}for(let e of this.edges){let[t,n]=this.splitRef(e.source),[r,i]=this.splitRef(e.target);e.source=t,e.target=r,n!==void 0&&(e.sourcePort=n),i!==void 0&&(e.targetPort=i)}}unexposedMessage(e,t){let n=e.entries.map(t=>`${e.id}.${t.id}`),r=n.length?`; connect to ${n.join(` or `)}`:``;return e.diagram?.nodes.some(e=>e.id===t)?`'${t}' is inside system '${e.id}' but is not an entry point; only entry points are reachable from outside: add expose ${t} -> "Use case"${r}`:`System '${e.id}' has no entry point '${t}'${r}`}splitRef(e){let t=e.indexOf(`.`);if(t===-1)return[e,void 0];let n=e.slice(0,t);return[n,this.systemById.has(n)?e.slice(t+1):void 0]}onlyEntry(e,t){let n=this.systemById.get(e);if(n&&n.entries.length!==0){if(n.entries.length===1)return n.entries[0].id;this.errorOnce(`Say which entry point of '${e}' this step enters: ${n.entries.map(t=>`${e}.${t.id}`).join(` or `)}`,t)}}parseUseCase(e,t){let n=e[0];if(this.stack.length>0){this.error(`A usecase must be declared at the top level`,this.locOf(n,t));return}let r=e[1];if(r?.kind!==`string`&&r?.kind!==`ident`){this.error(`Expected a usecase name, e.g. usecase "Place order" {`,this.locOf(n,t));return}let i=2,a;if(e[i]?.kind===`string`&&(a=e[i++].value),e[i]?.kind!==`lbrace`){this.error(`Expected { after usecase name`,this.locOf(e[i]??e[i-1],t));return}this.expectEnd(e,i+1,t);let o=this.locOf(r,t),s={id:this.useCaseId(r.value),name:r.value,description:a,steps:[],scenarios:[],loc:o},c={kind:`usecase`,useCase:s,body:{items:[]},parCount:0,loc:o};this.useCases.push({useCase:s,body:c.body}),this.stack.push(c)}parseAlt(e,t){let n=e[0],r=this.top();if(r?.kind!==`usecase`&&r?.kind!==`alt`){this.error(r?.kind===`par`?`alt blocks cannot be inside a par block`:`alt is only allowed inside a usecase`,this.locOf(n,t));return}let i=e[1];if(i?.kind!==`string`&&i?.kind!==`ident`){this.error(`Expected a scenario name, e.g. alt "Not found" {`,this.locOf(n,t));return}let a=2,o;if(e[a]?.kind===`ident`&&e[a].value===`when`){let n=e[a+1];if(n?.kind!==`string`){this.error(`Expected a condition after when, e.g. alt "Not found" when "the order does not exist" {`,this.locOf(n??e[a],t));return}o=n.value.trim()||void 0,a+=2}if(e[a]?.kind!==`lbrace`){this.error(a===2?`Expected { after alt name`:`Expected { after the alt condition`,this.locOf(e[a]??e[a-1],t));return}if(this.expectEnd(e,a+1,t),this.stack.filter(e=>e.kind===`alt`).length>=16){let e=this.locOf(n,t);this.error(`alt blocks can nest at most 16 deep; this one is skipped`,e),this.stack.push({kind:`section`,section:`test`,discard:!0,skipped:`alt '${i.value}'`,loc:e});return}let s=r.body,c=s.openAlt;c||(c={kind:`alt`,branches:[]},s.items.push(c));let l=this.locOf(i,t);c.branches.some(e=>e.name===i.value)&&this.warning(`Duplicate alt name '${i.value}'`,l);let u={items:[]};c.branches.push({name:i.value,condition:o,items:u.items,loc:l}),s.openAlt=void 0,this.stack.push({kind:`alt`,name:i.value,body:u,owner:s,set:c,loc:l})}closeFrame(){let e=this.stack.pop();e?.kind===`alt`&&(e.owner.openAlt=e.set)}parsePar(e,t){let n=e[0],r=this.top();if(r?.kind!==`usecase`&&r?.kind!==`alt`){this.error(r?.kind===`par`?`par blocks cannot be nested`:`par is only allowed inside a usecase`,this.locOf(n,t));return}if(e[1]?.kind!==`lbrace`){this.error(`Expected { after par`,this.locOf(e[1]??n,t));return}this.expectEnd(e,2,t),r.body.openAlt=void 0;let i=this.currentUseCase();i.parCount++,this.stack.push({kind:`par`,group:i.parCount,loc:this.locOf(n,t)})}parseNode(e,t){let r=e[0],i=this.locOf(r,t);if(this.inUseCase()){this.error(`Declare nodes outside usecase blocks; steps look like a -> b : label`,i);return}let a={id:r.value,kind:`component`,name:r.value,type:`shape`,techStack:I,parent:this.currentGroup(),loc:i},o=0,s={};for(let i=1;i<e.length;i++){let c=e[i],l=this.readStylePart(e,i,t,s,!0),u=l===0?this.readRank(e,i,t,a):l;if(u===void 0)return;if(u>0)i+=u-1;else if(c.kind===`string`&&o<2)o++===0?a.name=c.value:a.description=c.value;else if(c.kind===`tech`){let e=n(c.value);e&&(a.type=e.type,a.techStack=e.techStack,a.kind=e.type===`text`?`text`:e.type===`group`?`group`:`component`),this.techRefs.push({node:a,value:c.value,loc:this.locOf(c,t)})}else if(c.kind===`team`)a.ownerTeam=c.value;else if(c.kind===`ident`&&c.value===`pos`){let[n,r,o]=[e[i+1],e[i+2],e[i+3]];if(n?.kind!==`number`||r?.kind!==`comma`||o?.kind!==`number`){this.error(`Expected pos x,y`,this.locOf(c,t));return}a.position={x:Number(n.value),y:Number(o.value)},i+=3}else if(c.kind===`ident`&&R.test(c.value)){let e=Number(R.exec(c.value)[1]);if(e<1){this.error(`A node needs at least one replica: x1, x2, …`,this.locOf(c,t));return}a.replicas=e}else if(c.kind===`const`){let e=this.replicasOf(c,t,`A node needs a whole number of replicas, at least 1: x1, x2, …`);if(e===void 0)return;a.replicas=e}else if(c.kind===`label`||c.kind===`arrow`){this.error(`Expected '${r.value} -> target' for a connection`,this.locOf(c,t));return}else{this.error(`Unexpected ${$(c)} in node declaration`,this.locOf(c,t));return}}this.applyStyle(a,s),this.addNode(a)}parseConnection(e,t){let n=t+1,[r,i,a]=e,o=e[3]?.kind===`tag`?e[3]:void 0,s=e[o?4:3];if(a?.kind!==`ident`)return this.error(`Expected a target id after the arrow`,this.locOf(a??i,n)),t;if(o&&e[4]?.kind===`tag`)return this.error(`A connection takes one tag`,this.locOf(e[4],n)),t;if(e.length>(o?5:4)||s&&s.kind!==`label`)return this.error(`Expected : before the connection label`,this.locOf(s,n)),t;let c=s?.value??``,l=t,u=new w,d=u.feed(c);if(d>0){for(;d>0&&l+1<this.lines.length;){l++;let e=`
`+this.lines[l];c+=e,d=u.feed(e)}d>0&&this.error(`Unclosed { or [ in payload`,this.locOf(s,n)),c=c.trimEnd()}let f={line:n,col:r.col,length:(s??a).col+(s??a).length-r.col,...this.fileField()},p=r.value,m=a.value,h=i.value,g={id:m,loc:this.locOf(a,n)};this.references.push({id:p,loc:this.locOf(r,n)},g);let _=this.top(),v=_?.kind===`usecase`||_?.kind===`alt`||_?.kind===`par`;if(o&&v)return this.error(`Tags style connections in the architecture, not use case steps`,this.locOf(o,n)),l;if(v){let e=this.currentBody();e.openAlt=void 0;let t=h===`-->`?{rest:c,col:s&&this.labelStart(s,n)}:this.readLabelPrefixes(c,s,n);e.items.push({kind:`step`,step:{from:p,to:m,arrow:h,label:t.rest,parallelGroup:_.kind===`par`?_.group:void 0,...t.multiplier===void 0?{}:{multiplier:t.multiplier},...t.sizeBytes===void 0?{}:{sizeBytes:t.sizeBytes},...t.col===void 0?{}:{labelCol:t.col},loc:f}})}else if(h===`-x`)this.error(`'-x' marks a failed call and is only allowed in use case steps`,this.locOf(i,n));else{let e=`${p}->${m}`,t=this.edgeCount.get(e)??0;this.edgeCount.set(e,t+1);let r={id:t?`${e}#${t+1}`:e,source:p,target:m,label:Q(c)||void 0,loc:f};o&&(r.tag=o.value,this.tagRefs.push({tag:o.value,loc:this.locOf(o,n),target:r})),o||(g.edgeTarget=r),this.edges.push(r)}return l}readLabelPrefixes(e,t,n){let r={rest:e};if(!t)return r;let i=this.labelStart(t,n),a=0;for(;;){let t=e.slice(a),o=e=>({line:n,col:i+a,length:e,...this.fileField()}),s=/^x(\d+)(?=\s|$)/.exec(t),c=t.startsWith(`~`)?/^~(\S*)/.exec(t):null,l=s??c;if(!l)break;if(s){let e=Number(s[1]);r.multiplier===void 0?e<1?this.error(`A fan-out needs at least one call per request: x1, x2, …`,o(l[0].length)):r.multiplier=e:this.error(`The fan-out is given twice; write one x<N>`,o(l[0].length))}else{let e=Ue(c[1]);r.sizeBytes===void 0?`error`in e?this.error(e.error,o(l[0].length)):r.sizeBytes=e.value:this.error(`The payload size is given twice; write one ~<size>`,o(l[0].length))}a+=l[0].length,a+=e.slice(a).length-e.slice(a).trimStart().length}return r.rest=e.slice(a),r.col=i+a,r}labelStart(e,t){let n=this.lines[t-1].slice(e.col);return e.col+1+(n.length-n.trimStart().length)}openSection(e,t,n,r={}){let i=t[0],a=this.locOf(i,n);return this.stack.length>0?(this.error(`${e} is only allowed at the top level`,a),this.skipSection(e,t,n),!1):((e===`traffic`||e===`requirements`||e===`capacity`||e===`legend`)&&this.expectEnd(t,2,n),this.stack.push({kind:`section`,section:e,...r,loc:a}),!0)}skipSection(e,t,n){t[t.length-1].kind===`lbrace`&&this.stack.push({kind:`section`,section:e,discard:!0,loc:this.locOf(t[0],n)})}closeSection(e){e.test&&e.test.assertions.length===0&&this.warning(`Test '${e.test.name}' has no assertions`,e.test.loc),e.whatif&&e.whatif.changes.length===0&&this.warning(`What-if '${e.whatif.name}' changes nothing`,e.whatif.loc)}parseSectionLine(e,t,n){switch(e.section){case`traffic`:return this.parseTrafficLine(t,n);case`requirements`:return this.parseRequirement(t,n);case`capacity`:return this.parseCapacityLine(t,n);case`legend`:return this.parseLegendLine(t,n);case`entity`:return this.parseField(e.entity,t,n);case`decision`:return this.parseDecisionLine(e.decision,t,n);case`test`:{let r=this.parseAssertion(t,n);r&&e.test.assertions.push(r);return}case`whatif`:return this.parseWhatIfLine(e.whatif,t,n)}}readStylePart(e,t,n,r,i){let a=e[t];if(a.kind===`tag`){if(r.tag){this.error(`A ${i?`node`:`group`} takes one tag; '.${r.tag.value}' is already set`,this.locOf(a,n));return}return r.tag={value:a.value,loc:this.locOf(a,n)},1}if(Y(a,`color`)){let i=this.readColor(e[t+1],a,n);return i===void 0?void 0:(r.color=i,2)}return i&&Y(a,`critical`)?(r.critical=!0,1):0}readColor(e,t,n){let r=`${_.join(`, `)}, or a hex value after color, like color #3b82f6`;if(e?.kind!==`ident`&&e?.kind!==`hex`){this.error(`Expected a color after ${t.value}: ${r}`,this.locOf(e??t,n));return}let i=g(e.value);if(i)return{name:e.value,hex:i};{let t=h(e.value);this.error(`Unknown color '${e.value}'.${t?` Did you mean '${t}'?`:``} Use ${r}`,this.locOf(e,n))}}applyStyle(e,t){t.color&&(e.color=t.color.name,e.style={color:t.color.hex}),t.critical&&(e.critical=!0),t.tag&&(e.tag=t.tag.value,this.tagRefs.push({tag:t.tag.value,loc:t.tag.loc,target:e}))}parseLegendLine(e,t){let[n]=e;if(n.kind!==`ident`){this.error(`Expected a legend entry, e.g. owned "Owned by us" green`,this.locOf(n,t));return}let r=this.locOf(n,t),i={id:n.value,label:n.value,loc:r},a=1;for(e[a]?.kind===`string`&&(i.label=e[a++].value);a<e.length;a++){let n=e[a];if(Y(n,`dashed`)||Y(n,`dotted`))i.dash=n.value;else if(n.kind===`ident`){let r=n.value===`color`,o=this.readColor(r?e[a+1]:n,n,t);if(!o)return;i.colorName=o.name,i.color=o.hex,r&&a++}else{this.error(`Unexpected ${$(n)} in legend entry; expected a color, dashed or dotted`,this.locOf(n,t));return}}let o=this.legend.find(e=>e.id===i.id);o?this.error(`Duplicate legend entry '${i.id}' (first declared ${this.where(o.loc,r)})`,r):this.legend.push(i)}resolveTags(){let e=new Map(this.legend.map(e=>[e.id,e]));for(let t of this.tagRefs){let n=e.get(t.tag);if(!n){let n=[...e.keys()].find(e=>m(e,t.tag)<=2),r=n?` Did you mean '.${n}'?`:``;this.error(`Unknown tag '.${t.tag}'; add it to the legend, e.g. legend { ${t.tag} "What it means" blue }.${r}`,t.loc);continue}let r=t.target.style?.color??n.color;(r||n.dash)&&(t.target.style={...r?{color:r}:{},...n.dash?{dash:n.dash}:{}})}}parseTrafficLine(e,t){let[n,r]=e;if(n.kind!==`string`){this.error(`Expected a use case name in quotes and a rate, e.g. "Redirect" 100k rps`,this.locOf(n,t));return}let i=this.quantityOf(r,`rps`,n,t);if(i===void 0)return;let a={useCase:n.value,rps:i,loc:this.lineLoc(e,t)},o=2;if(Y(e[o],`peak`)){let n=e[o],r=e[o+1],s;if(r?.kind===`ident`&&z.test(r.value))s=i*Number(z.exec(r.value)[1]);else if(r?.kind===`const`&&r.value.startsWith(`x`)){let e=this.countOf(r,t);if(e===void 0)return;s=i*e}else if(r?.kind===`quantity`||r?.kind===`number`||K(r))s=this.quantityOf(r,`rps`,n,t);else{this.error(`Expected the peak after peak, as a multiple of the average (peak x3) or a rate (peak 60k rps)${r?`, not ${$(r)}`:``}`,this.locOf(r??n,t));return}if(s===void 0)return;if(s<i){this.error(`The peak cannot be below the average, ${i.toLocaleString(`en-US`)} rps`,this.locOf(r,t));return}a.avgRps=i,a.rps=Number(s.toPrecision(12)),o+=2}let s=[];if(e[o]){let n=e[o++];if(!Y(n,`mix`)){this.error(`Unexpected ${$(n)}; expected mix "Scenario" 90%, "Other" 10%`,this.locOf(n,t));return}for(;;){let n=e[o];if(n?.kind!==`string`){this.error(`Expected a scenario name in quotes and its share, e.g. "Cache hit" 90%`,this.locOf(n??e[o-1],t));return}let r=this.quantityOf(e[o+1],`%`,n,t);if(r===void 0)return;let i=this.locOf(n,t);if(s.some(e=>e.scenario===n.value)){this.error(`Scenario '${n.value}' is in the mix twice`,i);return}if(s.push({scenario:n.value,share:r,loc:i}),o+=2,!e[o])break;if(e[o].kind!==`comma`){this.error(`Expected , between mix shares, not ${$(e[o])}`,this.locOf(e[o],t));return}o++}let r=s.reduce((e,t)=>e+t.share,0);if(r<=0){this.error(`Mix shares must add up to more than 0%`,this.locOf(n,t));return}Math.abs(r-100)>1e-9&&this.warning(`Mix shares add up to ${Number(r.toFixed(3))}%, not 100%; they are scaled to fit`,this.locOf(n,t)),a.mix=s.map(e=>({scenario:e.scenario,share:e.share/r}))}let c=this.locOf(n,t),l=this.traffic.find(e=>e.useCase===a.useCase);l?this.error(`Duplicate traffic for '${a.useCase}' (first ${this.where(l.loc,c)})`,c):(this.traffic.push(a),this.deferred.push(()=>{let e=this.checkUseCase(a.useCase,c);if(e)for(let t of s)this.checkScenario(e,t.scenario,t.loc)}))}parseRequirement(e,t){let[n]=e,r=this.lineLoc(e,t),i=`Expected a requirement: p99 "Use case" < 50ms, availability >= 99.9%, durable "Use case", survive any node failure, cost <= 3000 usd/month`;if(n.kind!==`ident`){this.error(i,this.locOf(n,t));return}let a=n.value,o=1,s,c=()=>{e[o]?.kind===`string`&&(s={name:e[o].value,loc:this.locOf(e[o],t)},o++)},l=(e,t)=>{this.requirements.push(e);let n=s;n&&this.deferred.push(()=>{let e=this.checkUseCase(n.name,n.loc);e&&t&&this.checkScenario(e,t.name,t.loc)})},u=()=>s?{useCase:s.name}:{};if(/^p\d+$/.test(a)){let i=Te[a];if(i===void 0){this.error(`Unknown percentile '${a}'; use p50, p90, p95, p99 or p999`,this.locOf(n,t));return}c();let d;if(Y(e[o],`scenario`)){let n=e[o+1];if(!s){this.error(`A scenario belongs to a use case; write ${a} "Use case" scenario "Scenario" < 100ms`,this.locOf(e[o],t));return}if(n?.kind!==`string`){this.error(`Expected a scenario name in quotes after scenario`,this.locOf(n??e[o],t));return}d={name:n.value,loc:this.locOf(n,t)},o+=2}if(!this.expectOp(e,o,[`<`,`<=`],`${a} "Use case" < 50ms`,t))return;let f=this.quantityOf(e[o+1],`ms`,e[o],t);if(f===void 0||!this.expectEnd(e,o+2,t))return;l({kind:`latency`,percentile:i,...u(),...d?{scenario:d.name}:{},maxMs:f,loc:r},d)}else switch(a){case`availability`:{if(c(),!this.expectOp(e,o,[`>=`,`>`],`availability "Use case" >= 99.9%`,t))return;let n=this.quantityOf(e[o+1],`%`,e[o],t);if(n===void 0)return;if(n>100){this.error(`Availability cannot be more than 100%`,this.locOf(e[o+1],t));return}if(!this.expectEnd(e,o+2,t))return;l({kind:`availability`,...u(),minPercent:n,loc:r});return}case`lag`:{if(c(),!s){this.error(`Expected a use case name in quotes, e.g. lag "Place order" < 30s`,this.locOf(e[1]??n,t));return}if(!this.expectOp(e,o,[`<`,`<=`],`lag "Use case" < 30s`,t))return;let i=this.quantityOf(e[o+1],`ms`,e[o],t);if(i===void 0||!this.expectEnd(e,o+2,t))return;l({kind:`lag`,useCase:s.name,maxMs:i,loc:r});return}case`durable`:if(c(),!s){this.error(`Expected a use case name in quotes, e.g. durable "Shorten"`,this.locOf(e[1]??n,t));return}if(!this.expectEnd(e,o,t))return;l({kind:`durable`,useCase:s.name,loc:r});return;case`survive`:{if(Y(e[1],`any`)&&Y(e[2],`node`)&&Y(e[3],`failure`)){this.expectEnd(e,4,t)&&l({kind:`survive`,target:`any`,loc:r});return}if(!Y(e[1],`failure`)||!Y(e[2],`of`)){this.error(`Expected survive any node failure, or survive failure of <node | [Tech] | any kind>`,this.locOf(e[1]??n,t));return}let i=this.parseSelector(e,3,t);if(!i||!this.expectEnd(e,i.next,t))return;l({kind:`survive`,target:i.selector,loc:r}),this.checkSelectorLater(i);return}case`cost`:{let n=this.parseCostScope(e,t);if(!n)return;let i=n.next;if(!this.expectOp(e,i,[`<=`,`<`],n.scope?`cost @Payments <= 500 usd/month`:`cost <= 3000 usd/month`,t))return;let a=this.quantityOf(e[i+1],`usd/month`,e[i],t);if(a===void 0||!this.expectEnd(e,i+2,t))return;l({kind:`cost`,maxUsdPerMonth:a,...n.scope?{scope:n.scope}:{},loc:r}),n.scope&&this.checkCostScope(n.scope,this.locOf(e[i-1],t));return}default:this.error(`Unknown requirement '${a}'. ${i}`,this.locOf(n,t))}}parseCostScope(e,t){let n=e[1];if(n?.kind===`team`)return{scope:{team:n.value},next:2};if(n?.kind===`tag`)return{scope:{tag:n.value},next:2};if(Y(n,`group`)){let r=e[2];if(r?.kind!==`ident`){this.error(`Expected a group id after group, e.g. cost group checkout <= 500 usd/month`,this.locOf(r??n,t));return}return{scope:{group:r.value},next:3}}if(n?.kind===`string`){let e=n.value.replace(/^@/,``);this.error(`A budget names a team as @${e}, a tag as .${e} or a group as group ${e}, without quotes`,this.locOf(n,t))}else return{next:1}}checkCostScope(e,t){this.deferred.push(()=>{let n=[...this.nodes.values()];if(`team`in e)n.some(t=>t.ownerTeam===e.team)||this.warning(`No node is owned by @${e.team}; give nodes the team with @${e.team} after their name`,t);else if(`tag`in e)n.some(t=>t.tag===e.tag)||this.warning(`No node or group has the tag .${e.tag}`,t);else{let n=this.nodes.get(e.group);n?n.kind!==`group`&&this.warning(`'${e.group}' is not a group; a budget covers a team (@team), a tag (.tag) or a group (group <id>)`,t):this.warning(`Unknown group '${e.group}'`,t)}})}parseCapacityLine(e,n){let[r]=e;if(r.kind!==`ident`){this.error(`Expected a node id and its overrides, e.g. db 20k rps latency 4ms`,this.locOf(r,n));return}let a={node:r.value,loc:this.lineLoc(e,n)},o=new Set,s,l;for(let t=1;t<e.length;){let i=e[t],c;if(i.kind===`quantity`||i.kind===`number`||K(i)){c=`rate`;let e=this.quantityOf(i,`rps`,i,n);if(e===void 0)return;a.rps=e,t++}else if(Y(i,`latency`)||Y(i,`availability`)||Y(i,`cost`)||Y(i,`timeout`)){c=i.value;let r=c===`latency`||c===`timeout`?`ms`:c===`availability`?`%`:`usd/month`,o=this.quantityOf(e[t+1],r,i,n);if(o===void 0)return;c===`latency`?a.latencyMs=o:c===`timeout`?a.timeoutMs=o:c===`availability`?a.availability=o:a.costUsd=o,t+=2}else if(Y(i,`hit`)){c=`hit`;let r=this.quantityOf(e[t+1],`%`,i,n);if(r===void 0)return;if(r>100){this.error(`A hit rate cannot be more than 100%`,this.locOf(e[t+1],n));return}a.hitPercent=r,s=this.locOf(i,n),t+=2}else if(Y(i,`errors`)){c=`errors`;let r=this.quantityOf(e[t+1],`%`,i,n);if(r===void 0)return;if(r>100){this.error(`An error rate cannot be more than 100%`,this.locOf(e[t+1],n));return}a.errorPercent=r,t+=2}else if(Y(i,`drain`)){c=`drain`;let r=this.quantityOf(e[t+1],`rps`,i,n);if(r===void 0)return;a.drainRps=r,l=this.locOf(i,n),t+=2}else if(Y(i,`retries`)){c=`retries`;let r=e[t+1],o=K(r)?this.countOf(r,n):r?.kind===`number`?Number(r.value):NaN;if(o===void 0)return;if(!Number.isInteger(o)||o<0||o>V){this.error(`Expected a whole number of retries from 0 to ${V}, e.g. retries 3`,this.locOf(r??i,n));return}a.retries=o,t+=2}else if(Y(i,`durable`)||Y(i,`volatile`))c=`durable or volatile`,a.durable=i.value===`durable`,t++;else if(Y(i,`reads`)||Y(i,`writes`)){c=i.value;let r=this.quantityOf(e[t+1],`rps`,i,n);if(r===void 0)return;c===`reads`?a.readRps=r:a.writeRps=r,t+=2}else if(Y(i,`shards`)){c=`shards`;let r=e[t+1],o=K(r)?this.countOf(r,n):r?.kind===`number`?Number(r.value):NaN;if(o===void 0)return;if(!Number.isInteger(o)||o<1){this.error(`Expected a whole number of shards, at least 1, e.g. shards 4`,this.locOf(r??i,n));return}a.shards=o,t+=2}else if(Y(i,`size`)){c=`size`;let r=e[t+1];if(!Y(r,`S`)&&!Y(r,`M`)&&!Y(r,`L`)){this.error(`Expected S, M or L after size${r?`, not ${$(r)}`:``}`,this.locOf(r??i,n));return}a.size=r.value,t+=2}else if(Y(i,`consistency`)){c=`consistency`;let r=e[t+1];if(!Y(r,`strong`)&&!Y(r,`eventual`)){this.error(`Expected strong or eventual after consistency${r?`, not ${$(r)}`:``}`,this.locOf(r??i,n));return}a.consistency=r.value,t+=2}else if(Y(i,`bandwidth`)||Y(i,`egress`)){c=i.value;let r=this.quantityOf(e[t+1],c===`bandwidth`?`MBps`:`usd/GB`,i,n);if(r===void 0)return;if(c===`bandwidth`){if(r<=0){this.error(`Bandwidth must be more than 0`,this.locOf(e[t+1],n));return}a.bandwidthMBps=r}else a.egressUsdPerGb=r;t+=2}else{this.error(`Unexpected ${$(i)}; expected ${B}`,this.locOf(i,n));return}if(c===`rate`?[`reads`,`writes`].find(e=>o.has(e)):(c===`reads`||c===`writes`)&&o.has(`rate`)&&c){this.error(`A rate sets both reads and writes; give either a rate or reads and writes for '${r.value}'`,this.locOf(i,n));return}if(o.has(c)){this.error(`${c[0].toUpperCase()}${c.slice(1)} is given twice for '${r.value}'`,this.locOf(i,n));return}o.add(c)}let u=this.locOf(r,n);if(o.size===0){this.warning(`Capacity line for '${r.value}' overrides nothing; add ${B}`,u);return}let d=this.capacity.find(e=>e.node===r.value);d?this.error(`Duplicate capacity for '${r.value}' (first ${this.where(d.loc,u)})`,u):(this.capacity.push(a),this.deferred.push(()=>{let e=this.nodes.get(r.value);if(!e){this.warning(`Unknown node '${r.value}' in capacity`,u);return}let n=[`shards`,`consistency`].filter(e=>o.has(e));n.length&&!i(t(e))&&this.warning(`'${r.value}' is not a data store (${c.join(`, `)}); ${n.join(` and `)} only apply to data stores`,u),s&&this.checkHitRate(e,a.hitPercent,s),l&&![`queue`,`broker`].includes(t(e))&&this.warning(`'${r.value}' is not a queue or broker; a drain rate only means something for one`,l)}))}checkHitRate(e,n,r){let i=t(e);i!==`cache`&&i!==`cdn`&&this.warning(`'${e.id}' is not a cache or CDN; a hit rate only means something for one`,r);for(let t of this.traffic){if(!t.mix?.length)continue;let i=this.built.find(e=>e.name===t.useCase);i?.scenarios.some(t=>t.steps.some(t=>t.toServiceId===e.id))&&this.info(`"${i.name}" splits its traffic into scenarios with mix, so its mix decides the hits and misses of '${e.id}', not the ${n}% hit rate`,r)}}parseEntity(e,n){let r=e[1],a=2,o;if(Y(e[a],`in`)){let t=e[a+1];if(t?.kind!==`ident`){this.error(`Expected the id of the node that stores the entity after in, e.g. entity Url in db {`,this.locOf(t??e[a],n)),this.skipSection(`entity`,e,n);return}o={id:t.value,loc:this.locOf(t,n)},a+=2}let s=e[a]?.kind===`string`?e[a++].value:void 0;if(e[a]?.kind!==`lbrace`){this.error(`Expected { after the entity header, e.g. entity Url in db "Short codes" {`,this.locOf(e[a]??e[a-1],n)),this.skipSection(`entity`,e,n);return}this.expectEnd(e,a+1,n);let l=this.locOf(r,n),u={name:r.value,...o?{store:o.id}:{},...s===void 0?{}:{description:s},fields:[],loc:l},d=this.entities.find(e=>e.name===u.name);if(d)this.error(`Duplicate entity '${u.name}' (first ${this.where(d.loc,l)})`,l),this.skipSection(`entity`,e,n);else if(this.openSection(`entity`,e,n,{entity:u})&&(this.entities.push(u),o)){let{id:e,loc:n}=o;this.deferred.push(()=>{let r=this.nodes.get(e);r?i(t(r))||this.warning(`'${e}' is not a data store (${c.join(`, `)}); entity '${u.name}' is placed in a ${t(r)}`,n):this.warning(`Unknown node '${e}'`,n)})}}parseField(e,t,n){let[r,i]=t;if(r.kind!==`ident`){this.error(`Expected a field: name type [key] [index] [unique] [optional], e.g. code string key`,this.locOf(r,n));return}if(i?.kind!==`ident`){this.error(`Expected a type after '${r.value}', e.g. ${r.value} string`,this.locOf(i??r,n));return}let a=[];for(let e of t.slice(2)){if(e.kind!==`ident`||!Ee.includes(e.value)){this.error(`Unknown field flag ${$(e)}; use key, index, unique or optional`,this.locOf(e,n));return}if(a.includes(e.value)){this.error(`Flag '${e.value}' is given twice`,this.locOf(e,n));return}a.push(e.value)}e.fields.some(e=>e.name===r.value)?this.error(`Duplicate field '${r.value}' in entity '${e.name}'`,this.locOf(r,n)):e.fields.push({name:r.value,type:i.value,flags:a})}parseDecision(e,t){let n=e[1],r={title:n.value,rejected:[],loc:this.locOf(n,t)},i=e[2];if(i.kind===`lbrace`){this.expectEnd(e,3,t),this.openSection(`decision`,e,t,{decision:r})&&this.decisions.push(r);return}if(!Y(i,`because`)){this.error(`Expected because "reason" or { after the decision title, not ${$(i)}`,this.locOf(i,t)),this.skipSection(`decision`,e,t);return}if(this.stack.length>0){this.error(`decision is only allowed at the top level`,this.locOf(e[0],t));return}let a=e[3];a?.kind===`string`?this.expectEnd(e,4,t)&&(r.because=a.value,this.decisions.push(r)):this.error(`Expected the reason in quotes after because`,this.locOf(a??i,t))}parseDecisionLine(e,t,n){let[r]=t;if(Y(r,`because`)){if(t[1]?.kind!==`string`){this.error(`Expected the reason in quotes after because`,this.locOf(t[1]??r,n));return}if(e.because!==void 0){this.error(`A decision has one because; list the other options with rejected "option" "reason"`,this.locOf(r,n));return}this.expectEnd(t,2,n)&&(e.because=t[1].value)}else if(Y(r,`rejected`)){let[,r,i]=t;if(r?.kind!==`string`||i?.kind!==`string`){let e=r?.kind===`string`?i:r;this.error(`Expected rejected "option" "reason"`,this.locOf(e??t[t.length-1],n));return}this.expectEnd(t,3,n)&&e.rejected.push({option:r.value,reason:i.value})}else this.error(`Expected because "reason" or rejected "option" "reason"`,this.locOf(r,n))}parseTest(e,t){let n=e[1],r=this.locOf(n,t);if(e[2].kind!==`lbrace`){this.error(`Expected { after the test name, not ${$(e[2])}`,this.locOf(e[2],t)),this.skipSection(`test`,e,t);return}this.expectEnd(e,3,t);let i=this.tests.find(e=>e.name===n.value);if(i){this.error(`Duplicate test '${n.value}' (first ${this.where(i.loc,r)})`,r),this.skipSection(`test`,e,t);return}let a={name:n.value,assertions:[],loc:r};this.openSection(`test`,e,t,{test:a})&&this.tests.push(a)}parseWhatIf(e,t){let n=e[1],r=this.locOf(n,t);if(e[2].kind!==`lbrace`){this.error(`Expected { after the what-if name, not ${$(e[2])}`,this.locOf(e[2],t)),this.skipSection(`whatif`,e,t);return}this.expectEnd(e,3,t);let i=this.whatifs.find(e=>e.name===n.value);if(i){this.error(`Duplicate what-if '${n.value}' (first ${this.where(i.loc,r)})`,r),this.skipSection(`whatif`,e,t);return}let a={name:n.value,changes:[],loc:r};this.openSection(`whatif`,e,t,{whatif:a})&&this.whatifs.push(a)}parseWhatIfLine(e,t,n){let[r,i,a]=t,o=this.lineLoc(t,n),s=e=>{let t=this.locOf(e,n);this.deferred.push(()=>{this.nodes.has(e.value)||this.warning(`Unknown node '${e.value}' in what-if`,t)})};if(r.kind===`ident`&&(i?.kind===`ident`&&R.test(i.value)||i?.kind===`const`)){if(!this.expectEnd(t,2,n))return;let a=i.kind===`const`?this.replicasOf(i,n,`A what-if needs a whole number of replicas, at least x1; to take a node down, write fail <node>`):Number(R.exec(i.value)[1]);if(a===void 0)return;if(a<1){this.error(`A what-if needs at least one replica, x1; to take a node down, write fail <node>`,this.locOf(i,n));return}if(e.changes.some(e=>e.kind===`replicas`&&e.node===r.value)){this.error(`Replicas of '${r.value}' are set twice in this what-if`,this.locOf(r,n));return}s(r),e.changes.push({kind:`replicas`,node:r.value,replicas:a,loc:o})}else if(r.kind===`ident`&&i?.kind===`ident`&&z.test(i.value))this.error(`Replicas are a whole number, e.g. ${r.value} x4`,this.locOf(i,n));else if(r.kind===`ident`&&Y(i,`hit`)&&t.length>2){let c=this.quantityOf(a,`%`,i,n);if(c===void 0||!this.expectEnd(t,3,n))return;if(c>100){this.error(`A hit rate cannot be more than 100%`,this.locOf(a,n));return}if(e.changes.some(e=>e.kind===`hit`&&e.node===r.value)){this.error(`The hit rate of '${r.value}' is set twice in this what-if`,this.locOf(r,n));return}s(r),e.changes.push({kind:`hit`,node:r.value,percent:c,loc:o})}else if(r.kind===`ident`&&Y(i,`errors`)&&t.length>2){let c=this.quantityOf(a,`%`,i,n);if(c===void 0||!this.expectEnd(t,3,n))return;if(c>100){this.error(`An error rate cannot be more than 100%`,this.locOf(a,n));return}if(e.changes.some(e=>e.kind===`errors`&&e.node===r.value)){this.error(`The error rate of '${r.value}' is set twice in this what-if`,this.locOf(r,n));return}s(r),e.changes.push({kind:`errors`,node:r.value,percent:c,loc:o})}else if(Y(r,`fail`)){if(i?.kind!==`ident`){this.error(`Expected the node that fails, e.g. fail cache`,this.locOf(i??r,n));return}if(!this.expectEnd(t,2,n))return;if(e.changes.some(e=>e.kind===`fail`&&e.node===i.value)){this.error(`'${i.value}' fails twice in this what-if`,this.locOf(i,n));return}s(i),e.changes.push({kind:`fail`,node:i.value,loc:o})}else if(Y(r,`traffic`)){if(i?.kind!==`string`){this.error(`Expected a use case name in quotes, e.g. traffic "Checkout" x3 or traffic "Checkout" 50k rps`,this.locOf(i??r,n));return}let s;if(a?.kind===`ident`&&z.test(a.value)){let e=Number(z.exec(a.value)[1]);s={kind:`traffic`,useCase:i.value,multiply:e,loc:o}}else if(a?.kind===`const`&&a.value.startsWith(`x`)){let e=this.countOf(a,n);if(e===void 0)return;s={kind:`traffic`,useCase:i.value,multiply:e,loc:o}}else{let e=this.quantityOf(a,`rps`,i,n);if(e===void 0)return;s={kind:`traffic`,useCase:i.value,rps:e,loc:o}}if(!this.expectEnd(t,3,n))return;if(e.changes.some(e=>e.kind===`traffic`&&e.useCase===i.value)){this.error(`Traffic of '${i.value}' is changed twice in this what-if`,this.locOf(i,n));return}let c=this.locOf(i,n);this.deferred.push(()=>this.checkUseCase(i.value,c)),e.changes.push(s)}else this.error(`Expected a what-if change: traffic "Use case" x3, traffic "Use case" 50k rps, fail <node>, <node> x4, <node> hit 40% or <node> errors 20%`,this.locOf(r,n))}parseAssertion(e,t){let n=this.lineLoc(e,t),[r]=e,i=[],a=n=>{let r=this.parseSelector(e,n,t);return r&&i.push(r),r},o=(n,r)=>{if(this.expectEnd(e,r,t))return i.forEach(e=>this.checkSelectorLater(e)),n},s=(n,r,i)=>{for(let[a,o]of r.entries())if(!Y(e[n+a],o))return this.error(`Expected '${o}' here, e.g. ${i}`,this.locOf(e[n+a]??e[e.length-1],t)),!1;return!0};if(Y(r,`no`)&&Y(e[1],`path`)){let e=`no path from client to any database`;if(!s(2,[`from`],e))return;let t=a(3);if(!t||!s(t.next,[`to`],e))return;let r=a(t.next+1);return r?o({kind:`noPath`,from:t.selector,to:r.selector,loc:n},r.next):void 0}if(r.kind!==`string`){if(r.kind!==`ident`&&r.kind!==`tech`){this.error(H,this.locOf(r,t));return}let i=Y(r,`in`)&&e[1]?.kind===`string`?{name:e[1].value,loc:this.locOf(e[1],t)}:void 0,c=a(i?2:0);if(!c)return;let l=e[c.next];if(Y(l,`calls`)||Y(l,`never`)){let e=l.value===`never`;if(e&&!s(c.next+1,[`calls`],`any service never calls any storage`))return;let t=a(c.next+(e?2:1));if(!t)return;let r=o({kind:`senderCalls`,...i?{useCase:i.name}:{},from:c.selector,to:t.selector,quantifier:e?`never`:`some`,loc:n},t.next);return r&&i&&this.deferred.push(()=>this.checkUseCase(i.name,i.loc)),r}if(i){this.error(`Expected calls or never calls here, e.g. in "${i.name}" api calls db`,this.locOf(l??e[e.length-1],t));return}if(!Y(l,`has`)){this.error(H,this.locOf(l??r,t));return}let u=c.next+1,d=`api has replicas >= 2`;if(!s(u,[`replicas`],d)||!this.expectOp(e,u+1,[`>=`],d,t))return;let f=e[u+2];if(f?.kind!==`number`||Number(f.value)<1){this.error(`Expected a whole number of replicas, at least 1`,this.locOf(f??e[u+1],t));return}return o({kind:`replicas`,target:c.selector,min:Number(f.value),loc:n},u+3)}let c=r.value,l=this.locOf(r,t),u=1,d;if(Y(e[u],`scenario`)){let n=e[u+1];if(n?.kind!==`string`){this.error(`Expected a scenario name in quotes after scenario`,this.locOf(n??e[u],t));return}d={name:n.value,loc:this.locOf(n,t)},u+=2}let f=d?{scenario:d.name}:{},p=e[u],m=e=>!d||(this.error(`${e} is about the whole use case; leave out scenario "…"`,d.loc),!1),h=n=>{let r=e[n],i=(n,r,i)=>{let a=e[n];if(a?.kind===`ident`||a?.kind===`string`)return a.value;this.error(`Expected ${r} here, e.g. ${i}`,this.locOf(a??e[e.length-1],t))};if(Y(r,`uses`)){let e=`"${c}" uses INSERT on db`,t=i(n+1,`an operation`,e);if(t===void 0||!s(n+2,[`on`],e))return;let r=a(n+3);return r&&{target:r,match:{op:t},next:r.next}}if(Y(r,`sends`)){let e=`"${c}" sends header Authorization to api`;if(!s(n+1,[`header`],e))return;let t=i(n+2,`a header name`,e);if(t===void 0||!s(n+3,[`to`],e))return;let r=a(n+4);return r&&{target:r,match:{header:t},next:r.next}}if(!Y(r,`calls`)){this.error(`Expected calls, uses or sends header here, e.g. "${c}" never calls any database`,this.locOf(r??e[e.length-1],t));return}let o=a(n+1);if(!o)return;if(!Y(e[o.next],`with`))return{target:o,next:o.next};let[l,u]=[e[o.next+1],e[o.next+2]],d=`"${c}" calls api with GET /urls/{code}`;if(l?.kind!==`ident`||!F.includes(l.value.toUpperCase()))this.error(`Expected an HTTP method after with (${F.join(`, `)}), e.g. ${d}`,this.locOf(l??e[o.next],t));else if(u?.kind!==`path`)this.error(`Expected a path starting with / after ${l.value}, e.g. ${d}`,this.locOf(u??l,t));else return{target:o,match:{method:l.value.toUpperCase(),path:u.value},next:o.next+3}},g=e=>e.match?{match:e.match}:{},_;if(Y(p,`calls`)||Y(p,`uses`)||Y(p,`sends`)){let t=h(u);if(!t)return;let r=e[t.next];if(Y(r,`before`)&&Y(e[t.next+1],`responding`))_=o({kind:`beforeResponding`,useCase:c,...f,target:t.target.selector,match:t.match??{},loc:n},t.next+2);else if(Y(r,`before`)){let e=a(t.next+1);if(!e)return;_=o({kind:`before`,useCase:c,...f,first:t.target.selector,...g(t),then:e.selector,loc:n},e.next)}else if(Y(r,`after`)){let e=a(t.next+1);if(!e)return;_=o({kind:`after`,useCase:c,...f,target:t.target.selector,...g(t),after:e.selector,loc:n},e.next)}else _=o({kind:`calls`,useCase:c,...f,target:t.target.selector,...g(t),quantifier:`some`,loc:n},t.next)}else if(Y(p,`every`)){if(!s(u+1,[`scenario`],`"${c}" every scenario calls any cache`))return;let e=h(u+2);if(!e)return;_=o({kind:`calls`,useCase:c,...f,target:e.target.selector,...g(e),quantifier:`every`,loc:n},e.next)}else if(Y(p,`never`)&&Y(e[u+1],`waits`)){if(!s(u+2,[`for`],`"${c}" never waits for any queue`))return;let e=a(u+3);if(!e)return;_=o({kind:`neverWaits`,useCase:c,...f,target:e.selector,loc:n},e.next)}else if(Y(p,`starts`)){if(!m(`starts at`)||!s(u+1,[`at`],`"${c}" starts at any queue`))return;let e=a(u+2);if(!e)return;_=o({kind:`startsAt`,useCase:c,target:e.selector,loc:n},e.next)}else if(Y(p,`never`)){let e=h(u+1);if(!e)return;_=o({kind:`calls`,useCase:c,...f,target:e.target.selector,...g(e),quantifier:`never`,loc:n},e.next)}else if(Y(p,`writes`)){let e=a(u+1);if(!e||!s(e.next,[`before`,`responding`],`"${c}" writes db before responding`))return;_=o({kind:`writesBeforeResponding`,useCase:c,...f,target:e.selector,loc:n},e.next+2)}else if(Y(p,`responds`)){let r=e[u+1];if(!r||r.kind!==`number`&&r.kind!==`quantity`||!/^[1-5](\d\d|xx)$/.test(r.value)){this.error(`Expected a status code or class after responds, e.g. 201 or 4xx`,this.locOf(r??p,t));return}_=o({kind:`responds`,useCase:c,...f,status:r.value,loc:n},u+2)}else if(Y(p,`has`)){if(!m(`has scenario`)||!s(u+1,[`scenario`],`"${c}" has scenario "Not found"`))return;let r=e[u+2];if(r?.kind!==`string`){this.error(`Expected a scenario name in quotes after has scenario`,this.locOf(r??e[u+1],t));return}_=o({kind:`hasScenario`,useCase:c,scenario:r.value,loc:n},u+3)}else if(Y(p,`handles`)){if(!m(`handles failure`)||!s(u+1,[`failure`,`of`],`"${c}" handles failure of cache`))return;let e=a(u+3);if(!e)return;_=o({kind:`handlesFailure`,useCase:c,target:e.selector,loc:n},e.next)}else{this.error(`Expected ${Oe} after "${c}"`,this.locOf(p??r,t));return}return _&&this.deferred.push(()=>{let e=this.checkUseCase(c,l);e&&d&&this.checkScenario(e,d.name,d.loc)}),_}parseSelector(e,t,n){let r=[],i=t;for(;;){let t=this.parseSelectorAtom(e,i,n);if(!t)return;if(r.push(t),i=t.next,!Y(e[i],`or`))break;i++}return{selector:r.length===1?r[0].selector:{anyOf:r.map(e=>e.selector)},next:i,atoms:r}}parseSelectorAtom(t,r,i){let o=t[r];if(o?.kind===`tech`)return{selector:{tech:n(o.value)?.techStack??o.value},next:r+1,token:o,loc:this.locOf(o,i)};if(Y(o,`any`)){let n=t[r+1];if(Y(n,`strong`)||Y(n,`eventual`)){if(!Y(t[r+2],`store`)){this.error(`Expected 'store' here, e.g. any ${n.value} store`,this.locOf(t[r+2]??n,i));return}return{selector:{consistency:n.value},next:r+3,token:o,loc:this.locOf(o,i)}}if(n?.kind!==`ident`||!e(n.value)){this.error(`Expected a kind after any: ${a.join(`, `)}, or strong store / eventual store`,this.locOf(n??o,i));return}return{selector:{kind:n.value},next:r+2,token:o,loc:this.locOf(o,i)}}if(o?.kind===`ident`)return{selector:{node:o.value},next:r+1,token:o,loc:this.locOf(o,i)};this.error(`Expected a node id, [Tech] or any <kind>${o?`, not ${$(o)}`:``}`,this.locOf(o??t[t.length-1],i))}checkSelectorLater({atoms:e}){for(let{selector:t,token:i,loc:a}of e)`tech`in t&&!n(i.value)&&this.deferred.push(()=>{if(p(this.typeTable,i.value))return;let e=r(i.value);this.warning(`Unknown tech stack '${i.value}'${e?`. Did you mean '${e}'?`:``}`,a)}),`node`in t&&this.deferred.push(()=>{this.nodes.has(t.node)||this.warning(`Unknown node '${t.node}'`,a)})}checkUseCase(e,t){let n=this.built.find(t=>t.name===e);return n||this.warning(`Unknown use case '${e}'`,t),n}checkScenario(e,t,n){if(e.scenarios.some(e=>e.name===t))return;let r=e.scenarios.map(e=>`'${e.name}'`).join(`, `);this.warning(`Use case '${e.name}' has no scenario '${t}'; its scenarios are ${r}`,n)}quantityOf(e,t,n,r){let i=De[t];if(K(e)){let n=this.constantOf(e,r);if(!n)return;if(n.unit!==t){this.error(`'${e.value}' is ${n.text}, ${q(n.unit)}; expected ${i}`,this.locOf(e,r));return}return n.value}if(e?.kind!==`quantity`&&e?.kind!==`number`){this.error(`Expected ${i}${e?`, not ${$(e)}`:``}`,this.locOf(e??n,r));return}let a=this.locOf(e,r),o=this.lines[r-1].slice(e.col-1,e.col-1+e.length),s=O(o);if(`error`in s)this.error(s.error,a);else if(s.unit!==t)this.error(s.unit?`Expected ${i}, not '${o}'`:`'${o}' needs a unit: expected ${i}`,a);else return s.value}defineConstant(e,t){let[,n,r,i]=e;if(i?.kind!==`quantity`&&i?.kind!==`number`){this.error(`Expected a number or quantity after =, e.g. let ${n.value} = 120k rps${i?`, not ${$(i)}`:``}`,this.locOf(i??r,t));return}if(!this.expectEnd(e,4,t))return;let a=this.lines[t-1].slice(i.col-1,i.col-1+i.length),o=O(a);if(`error`in o){this.error(o.error,this.locOf(i,t));return}let s=this.locOf(n,t),c=this.constants.get(n.value);c?this.error(`Constant '${n.value}' is defined twice (first ${this.where(c.loc,s)})`,s):this.constants.set(n.value,{name:n.value,value:o.value,...o.unit?{unit:o.unit}:{},text:a.replace(/[ \t]+/g,` `),loc:s})}constantOf(e,t){let n=e.value.replace(/^x?\$/,``),r=this.constants.get(n);if(r)return r;let i=[...this.constants.keys()].find(e=>m(e,n)<=2);this.error(`Unknown constant '$${n}'${i?`; did you mean '$${i}'?`:`; define it with let ${n} = …`}`,this.locOf(e,t))}countOf(e,t){let n=this.constantOf(e,t);if(n){if(n.unit!==void 0)this.error(`'${e.value}' needs a plain number, as in let ${n.name} = 3; '$${n.name}' is ${n.text}, ${q(n.unit)}`,this.locOf(e,t));else return n.value}}replicasOf(e,t,n){if(!e.value.startsWith(`x`)){this.error(`Write x${e.value} for replicas`,this.locOf(e,t));return}let r=this.countOf(e,t);if(r!==void 0){if(!Number.isInteger(r)||r<1)this.error(`${n} ('${e.value}' is ${r})`,this.locOf(e,t));else return r}}expectOp(e,t,n,r,i){let a=e[t];return a?.kind===`op`&&n.includes(a.value)?!0:(this.error(`Expected ${n[0]} here, e.g. ${r}`,this.locOf(a??e[e.length-1],i)),!1)}buildUseCase(e,t){let n=Me(t.items);n.length>32&&(this.warning(`Too many scenarios (${n.length}); only the first 32 are kept`,e.loc),n=n.slice(0,32));let r=new Set,i=n.map(t=>{let n=t.names.length?Le(t.names.join(` `))||`scenario`:`main`,i=n;for(let e=2;r.has(i);e++)i=`${n}-${e}`;r.add(i);let a=this.buildSteps(e.id,i,t.steps),o=a[0],s=!!o&&(o.failed||(o.statusCode??0)>=400),c=t.conditions.join(` · `);return{id:i,name:t.names.length?t.names.join(` › `):e.name,outcome:s?`error`:`success`,...c?{condition:c}:{},steps:a,loc:t.locs.at(-1)??e.loc}}),a=i[0]?.steps??[],o=a[0];return{...e,entryServiceId:o?.fromServiceId,endpoint:o?.httpMethod?`${o.httpMethod} ${o.endpoint}`:void 0,steps:a,scenarios:i}}buildSteps(e,t,n){let r=[],i=new Set,a=t===`main`?e:`${e}-${t}`;for(let e of n){if(this.checkConnection(e),e.arrow===`-->`){let[t]=this.splitRef(e.from),[n]=this.splitRef(e.to),a=[...r].reverse().find(e=>e.fromServiceId===n&&e.toServiceId===t&&!i.has(e)&&!e.failed);if(!a){this.warning(`Response has no matching request from '${e.to}' to '${e.from}'`,e.loc);continue}i.add(a),a.responseLoc=e.loc,r.length>r.indexOf(a)+1&&(e.parallelGroup===void 0||e.parallelGroup!==a.parallelGroup)&&(a.deferredResponse={after:r.length,...e.parallelGroup===void 0?{}:{group:e.parallelGroup}});let o=e.label.match(/^(\d{3})\b\s*([\s\S]*)$/);if(o){a.statusCode=Number(o[1]);let n=a.toPort===void 0?this.nodes.get(t)?.resolvedType:this.portType(a.toServiceId,a.toPort);this.checkStatus(n,a.statusCode,this.labelLoc(e,0,3))}let s=Z(o?o[2]:e.label),c=s.body??s.text;c&&(a.responseBody=c,a.responseFormat=s.body?s.format:`FREE_TEXT`),a.executionType===`ASYNC_FIRE_AND_FORGET`&&(a.executionType=`ASYNC_REQUEST_RESPONSE`);continue}let t=ze(e.label),[n,o]=this.splitRef(e.from),[s,c]=this.splitRef(e.to),l=c??this.onlyEntry(s,e.loc),u=this.nodes.get(s),d=e.arrow===`->>`,f=l===void 0?u?.resolvedType:this.portType(s,l),p=this.typedOp(f,t.method,e);t.headers&&this.checkHeaders(f,t.headers,e),r.push({id:`${a}-${r.length+1}`,stepOrder:r.length,stepName:t.name||`${e.from} → ${e.to}`,fromServiceId:n,toServiceId:s,protocol:We(d,t.method,u),httpMethod:t.method??``,endpoint:t.endpoint??``,requestFormat:t.format??`JSON`,requestBody:t.body,responseFormat:`JSON`,description:t.description,executionType:d?`ASYNC_FIRE_AND_FORGET`:`SYNC_REQUEST_RESPONSE`,parallelGroup:e.parallelGroup,isParallel:e.parallelGroup!==void 0,isConditional:!1,...e.arrow===`-x`?{failed:!0}:{},loc:e.loc,...e.multiplier===void 0?{}:{multiplier:e.multiplier},...e.sizeBytes===void 0?{}:{sizeBytes:e.sizeBytes},access:p.access,...p.op?{op:p.op}:{},...t.headers?{headers:t.headers}:{},...l===void 0?{}:{toPort:l},...o===void 0?{}:{fromPort:o}})}return Ve(r),r}portType(e,t){let n=this.systemById.get(e);return n&&Be(n,t)}typedOp(e,t,n){let r=u(t,n.label);if(!e||e.ops.length===0)return{access:r};let i=t??_e(n.label);if(!i)return{access:r};let a=t?e.ops.find(e=>e.name.toUpperCase()===t):ge(e,n.label);if(a)return{access:a.access===`forward`?r:a.access,op:{...a}};let o=ve(e,i),s=he(e,this.typeTable),c=o?`Did you mean ${o}?`:`Its operations are ${s.slice(0,8).join(`, `)}${s.length>8?`, …`:``}.`,l=r===`write`?`Treated as a write, as before.`:`Treated as a comment.`,d=n.label.length-n.label.trimStart().length+(!t&&/^\s*"/.test(n.label)?1:0);return this.typeProblem(`${e.name} has no operation '${i}'. ${c} ${l}`,this.labelLoc(n,d,i.length)),{access:r}}checkStatus(e,t,n){if(!e||e.statuses.length===0||e.statuses.includes(t))return;let r=e.statuses.length>12?`${e.statuses.slice(0,12).join(`, `)}, …`:e.statuses.join(`, `);this.typeProblem(`${e.name} has no status ${t}; it answers ${r}`,n)}checkHeaders(e,t,n){if(!e||e.headers.length===0)return;let r=n.label.search(/\sheader\s/);for(let i of t){if(ye(e,i))continue;let t=be(e,i),a=n.label.indexOf(i,r+1);this.typeProblem(`${e.name} has no header '${i}'. ${t?`Did you mean ${t}?`:`Its headers are ${e.headers.join(`, `)}.`}`,this.labelLoc(n,Math.max(0,a),i.length))}}labelLoc(e,t,n){return e.labelCol===void 0?e.loc:{line:e.loc.line,col:e.labelCol+t,length:n,...e.loc.file===void 0?{}:{file:e.loc.file}}}typeProblem(e,t){this.options.strictOps?this.errorOnce(e,t):this.warning(e,t)}checkConnection(e){let[t]=this.splitRef(e.from),[n]=this.splitRef(e.to);if(this.edges.length===0||t===n||this.connected.has(`${t}|${n}`))return;let[r,i]=e.arrow===`-->`?[n,t]:[t,n];this.warning(`No connection between '${r}' and '${i}' in the architecture; add '${r} -> ${i}'`,e.loc)}createImplicitNodes(){for(let e of this.references)this.nodes.has(e.id)||this.nodes.set(e.id,{id:e.id,kind:`component`,name:e.id,type:`shape`,techStack:I,implicit:!0,loc:e.loc})}addNode(e){let t=this.nodes.get(e.id);t?this.error(`Duplicate id '${e.id}' (first declared ${this.where(t.loc,e.loc)})`,e.loc):this.nodes.set(e.id,e)}where(e,t){return e.file===t.file?`on line ${e.line}`:`in ${X(e.file??this.options.path??`the root document`)} on line ${e.line}`}resolveTech(e,i){let a=n(e);if(a)return{type:a.type,techStack:a.techStack};let c=e.trim();if(!c)return this.warning(`Empty tech stack; drawing a ${I}`,i),{type:`shape`,techStack:I};let l=r(c),u=l&&n(l),d=o(c)??(u?t({kind:`component`,type:u.type,techStack:u.techStack}):void 0)??`service`;return this.warning(ke(c,d,l),i),{type:s[d],techStack:c,inferredKind:d}}resolveTypes(){let e=d(this.typeDecls,W());this.diagnostics.push(...e.diagnostics),this.typeTable=e.table,this.types=e.types;for(let e of this.techRefs)this.applyTech(e)}applyTech({node:e,value:t,loc:r}){let i=p(this.typeTable,t);if(!i){if(n(t))return;let i=this.resolveTech(t,r);e.type=i.type,e.techStack=i.techStack,i.inferredKind&&(e.inferredKind=i.inferredKind);return}if(e.resolvedType=i,i.abstract){let e=[...this.typeTable.values()].find(e=>!e.abstract&&e.parents[0]===i.name);this.warning(`'${i.name}' is an abstract type; use a type that extends it${e?`, like [${e.name}]`:``}`,r)}let a=i.kind??o(i.name)??`service`,s=n(i.icon??U[a]);s&&(e.type=s.type,e.techStack=s.techStack,e.kind=s.type===`text`?`text`:s.type===`group`?`group`:`component`),i.kind?delete e.inferredKind:e.inferredKind=a}parseType(e,t,n){let r=e[t],i=Y(e[t+1],`extends`)?t+1:-1,a=i===-1?void 0:e[i+1],o={name:r.value,abstract:t===2,...a&&(a.kind===`ident`||a.kind===`tech`)?{parent:a.value,parentLoc:this.locOf(a,n)}:{},props:{},ops:[],statuses:[],headers:[],builtin:!1,loc:this.locOf(r,n)},s=i===-1?t+1:i+2,c=()=>{e[e.length-1].kind===`lbrace`&&this.stack.push({kind:`type`,decl:o,discard:!0,loc:o.loc})};if(i!==-1&&o.parent===void 0)return this.error(`Expected the parent type after extends, e.g. type LedgerDb extends PostgreSQL {`,this.locOf(a??e[i],n)),c();if(e[s]?.kind!==`lbrace`)return this.error(`Expected { after the type header, e.g. type LedgerDb extends PostgreSQL {`,this.locOf(e[s]??e[s-1],n)),c();if(!o.name.trim())return this.error(`Expected a type name, e.g. type LedgerDb extends PostgreSQL {`,o.loc),c();if(this.stack.length>0)return this.error(`Declare types at the top level, not inside a block`,this.locOf(e[0],n)),c();if(e[e.length-1].kind===`rbrace`&&e.length>s+1){let t=e.slice(s+1,-1);t.length&&this.parseTypeLine(o,t,n)}else if(e.length>s+1)return this.error(`Expected the type body on the next lines, or on this one closed with }`,this.locOf(e[s+1],n)),c();else this.stack.push({kind:`type`,decl:o,loc:o.loc});this.typeDecls.push(o)}parseTypeLine(t,n,r){let[i,o]=n,s=e=>this.locOf(e??n[n.length-1],r);if(i.kind!==`ident`){this.error(`Expected a type property: ${P}`,s(i));return}let c=i.value,l=(e,t)=>{if(!o||!e.includes(o.kind))this.error(`Expected ${t}`,s(o??i));else return this.expectEnd(n,2,r),o.value};switch(c){case`kind`:{let n=l([`ident`],`a kind after kind: ${a.join(`, `)}`);if(n===void 0)return;e(n)?t.kind=n:this.error(`Unknown kind '${n}'; use one of ${a.join(`, `)}`,s(o));return}case`protocol`:{let e=l([`ident`,`string`],`a protocol after protocol, e.g. protocol SQL`);e!==void 0&&(t.protocol=e);return}case`icon`:{let e=l([`ident`,`tech`,`string`],`a catalog tech after icon, e.g. icon PostgreSQL or icon [REST API]`);e!==void 0&&(t.icon=e);return}case`doc`:{let e=l([`string`],`a quoted description after doc, e.g. doc "Keeps the ledger"`);e!==void 0&&(t.doc=e);return}case`op`:this.parseTypeOp(t,n,r);return;case`status`:{let e=this.readList(n,1,r,[`number`],`status codes, e.g. status 200, 201, 404`);for(let n of e??[]){let e=Number(n.value);e<100||e>599?this.error(`'${n.value}' is not an HTTP status code (100 to 599)`,s(n)):t.statuses.includes(e)||t.statuses.push(e)}return}case`header`:{let e=this.readList(n,1,r,[`ident`,`string`],`header names, e.g. header Authorization, "Content-Type"`);for(let n of e??[])t.headers.some(e=>e.toLowerCase()===n.value.toLowerCase())||t.headers.push(n.value);return}}if(Object.hasOwn(N,c)){let e=c,n=N[e],r=l([`ident`],`${n.join(` or `)} after ${e}`);if(r===void 0)return;n.includes(r)?e===`durable`?t.props.durable=r===`true`:e===`consistency`?t.props.consistency=r:t.props.writeScaling=r:this.error(`Expected ${n.join(` or `)} after ${e}, not '${r}'`,s(o))}else if(Object.hasOwn(M,c)){let e=c,a=M[e],l=e===`availability`?`a percentage after availability, e.g. availability 99.95%`:`a number after ${e}, e.g. ${e} ${a===`rps`?`20k`:`4`}`;if(!o||o.kind!==`number`&&o.kind!==`quantity`){this.error(`Expected ${l}`,s(o??i));return}this.expectEnd(n,2,r);let u=O(o.value);if(`error`in u){this.error(u.error,s(o));return}if(u.unit!==void 0&&u.unit!==a){this.error(`Expected ${l}, not ${q(u.unit)}`,s(o));return}e===`availability`?u.unit===`%`&&u.value>0&&u.value<=100?t.props.availability=Number((u.value/100).toPrecision(12)):this.error(`Expected ${l}`,s(o)):t.props[e]=u.value}else this.error(`Unknown type property '${c}'; use ${P}`,s(i))}parseTypeOp(e,t,n){let r=t[1];if(!Y(r,`read`)&&!Y(r,`write`)&&!Y(r,`forward`)){this.error(`Expected read, write or forward after op, e.g. op read SELECT`,this.locOf(r??t[0],n));return}let i=2;for(;i<t.length&&!Y(t[i],`latency`)&&!Y(t[i],`cost`);)i++;let a=`operation names after op ${r.value}, e.g. op ${r.value} ${r.value===`read`?`SELECT`:r.value===`forward`?`MESSAGE`:`INSERT, UPDATE`}`,o=this.readList(t.slice(0,i),2,n,[`ident`,`string`],a);if(!o)return;let s={};for(let e=i;e<t.length;e+=2){let[r,i]=[t[e],t[e+1]];if(!Y(r,`latency`)&&!Y(r,`cost`)){this.error(`Unexpected ${$(r)}; an op ends with latency <n> and cost <n>`,this.locOf(r,n));return}let a=i&&(i.kind===`number`||i.kind===`quantity`)?O(i.value):void 0;if(!a||`error`in a||a.unit!==void 0||a.value<=0){this.error(`Expected a multiplier after ${r.value}, e.g. ${r.value} 2 or ${r.value} 0.5`,this.locOf(i??r,n));return}s[r.value]=a.value}for(let t of o){let n={name:t.value,access:r.value,...s},i=e.ops.findIndex(e=>e.name===n.name);i===-1?e.ops.push(n):e.ops[i]=n}}parseHeaders(e,t,n){let r=t.indexOf(`header`),i=r+6,a=C(t.slice(i));if(!a.trim()){this.error(`Expected header names, e.g. header Authorization, Content-Type`,{line:n,col:r+1,length:6,...this.fileField()});return}let o=i+1;for(let t of a.split(`,`)){let r=t.trim(),i=r.length>1&&r.startsWith(`"`)&&r.endsWith(`"`)?r.slice(1,-1):r,a={line:n,col:o+t.indexOf(r),length:Math.max(1,r.length),...this.fileField()};o+=t.length+1,xe.test(i)?e.headers.some(e=>e.toLowerCase()===i.toLowerCase())||e.headers.push(i):this.error(`Expected a header name, e.g. Content-Type${r?`, not '${r}'`:``}`,a)}}readList(e,t,n,r,i){let a=[];for(let o=t;o<e.length;o+=2){let[t,s]=[e[o],e[o+1]];if(!r.includes(t.kind)){this.error(`Expected ${i}`,this.locOf(t,n));return}if(a.push(t),s&&(s.kind!==`comma`||o+2>=e.length)){this.error(s.kind===`comma`?`Expected another name after ,`:`Expected , or the end of the line, not ${$(s)}`,this.locOf(s,n));return}}if(!a.length)this.error(`Expected ${i}`,this.locOf(e[t-1],n));else return a}useCaseId(e){let t=Le(e)||`usecase`,n=new Set(this.useCases.map(e=>e.useCase.id)),r=t;for(let e=2;n.has(r);e++)r=`${t}-${e}`;return r}top(){return this.stack[this.stack.length-1]}currentGroup(){let e=this.top();return e?.kind===`group`?e.id:void 0}currentUseCase(){for(let e=this.stack.length-1;e>=0;e--){let t=this.stack[e];if(t.kind===`usecase`)return t}}currentBody(){for(let e=this.stack.length-1;e>=0;e--){let t=this.stack[e];if(t.kind===`usecase`||t.kind===`alt`)return t.body}}inUseCase(){return this.currentUseCase()!==void 0}expectEnd(e,t,n){return e.length<=t||(this.error(`Unexpected ${$(e[t])}`,this.locOf(e[t],n)),!1)}lineLoc(e,t){let n=e[0],r=e[e.length-1];return{line:t,col:n.col,length:r.col+r.length-n.col,...this.fileField()}}locOf(e,t){return e?{line:t,col:e.col,length:e.length,...this.fileField()}:{line:t,col:1,length:1,...this.fileField()}}fileField(){return this.file===void 0?{}:{file:this.file}}error(e,t){this.diagnostics.push({severity:`error`,message:e,...t})}errorOnce(e,t){let n=`error\n${t.file??``}\n${t.line}\n${t.col}\n${e}`;this.warned.has(n)||(this.warned.add(n),this.error(e,t))}info(e,t){let n=`info\n${t.file??``}\n${t.line}\n${t.col}\n${e}`;this.warned.has(n)||(this.warned.add(n),this.diagnostics.push({severity:`info`,message:e,...t}))}warning(e,t){let n=`${t.file??``}\n${t.line}\n${t.col}\n${e}`;this.warned.has(n)||(this.warned.add(n),this.diagnostics.push({severity:`warning`,message:e,...t}))}};function Me(e){let t=[{names:[],conditions:[],locs:[],steps:[]}];for(let n of e){if(n.kind===`step`){for(let e of t)e.steps.push(n.step);continue}let e=[];for(let r of t){for(let t of n.branches)for(let n of Me(t.items))e.push({names:[...r.names,t.name,...n.names],conditions:[...r.conditions,...t.condition?[t.condition]:[],...n.conditions],locs:[...r.locs,t.loc,...n.locs],steps:[...r.steps,...n.steps]});if(e.length>128)break}t=e}return t}function Ne(e,t){let n=t.toLowerCase();return e.useCases.find(e=>e.name===t)??e.useCases.find(e=>e.name.toLowerCase()===n)??e.useCases.find(e=>e.id===t)}function Pe(e){return Y(e[0],`let`)&&e[1]?.kind===`ident`&&e[2]?.kind===`op`&&e[2].value===`=`}function K(e){return e?.kind===`const`&&e.value.startsWith(`$`)}var Fe={rps:`a rate`,ms:`a duration`,"%":`a percentage`,"usd/month":`a monthly cost`,MBps:`a bandwidth`,"usd/GB":`an egress price`};function q(e){return e?Fe[e]:`a plain number`}function J(e,t){let[n,r]=[e[t],e[t+1]];return(n?.kind===`ident`||n?.kind===`tech`)&&(r?.kind===`lbrace`||Y(r,`extends`))}function Y(e,t){return e?.kind===`ident`&&e.value===t}function Ie(e){return e.skipped?e.skipped:e.entity?`entity '${e.entity.name}'`:e.decision?`decision '${e.decision.title}'`:e.test?`test '${e.test.name}'`:e.whatif?`what-if '${e.whatif.name}'`:`${e.section} block`}function X(e){return e.split(/[\\/]/).pop()||e}function Le(e){return e.toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-|-$/g,``)}function Z(e){let t=e.trim(),n={json:`JSON`,xml:`XML`,text:`FREE_TEXT`},r=t.match(/^(json|xml|text)\s+([\s\S]+)$/i);if(r)return{text:``,format:n[r[1].toLowerCase()],body:r[2].trim()};let i=t.match(/^([\s\S]*?)\s+(json|xml)\s+([{[<][\s\S]*)$/i);if(i)return{text:i[1].trim(),format:n[i[2].toLowerCase()],body:i[3].trim()};let a=t.search(/(^|\s)[{[<]/);if(a!==-1){let e=t.slice(a).trim();return{text:t.slice(0,a).trim(),format:e.startsWith(`<`)?`XML`:`JSON`,body:e}}return{text:Q(t),format:`JSON`}}var Re=/^header\s+([A-Za-z0-9-]+(?:\s*,\s*[A-Za-z0-9-]+)*)(?=\s|$)\s*([\s\S]*)$/;function ze(e){let t=e.trim().match(/^([A-Z]+)\s+(\S+)\s*([\s\S]*)$/);if(t&&F.includes(t[1])){let e=Re.exec(t[3]),n=Z(e?e[2]:t[3]);return{...e?{headers:e[1].split(`,`).map(e=>e.trim())}:{},name:`${t[1]} ${t[2]}`,method:t[1],endpoint:t[2],description:n.text||void 0,format:n.body?n.format:void 0,body:n.body}}let n=Z(e);return{name:n.text,format:n.body?n.format:void 0,body:n.body}}function Be(e,n){let r=e.entries.find(e=>e.id===n)?.useCaseId,i=e.diagram,a=i?.useCases.find(e=>e.id===r)?.steps[0];if(!i||!a)return;let o=i.nodes.find(e=>e.id===a.fromServiceId);if(o&&t(o)!==`client`)return o.resolvedType;if(a.toPort!==void 0){let e=i.systems?.find(e=>e.id===a.toServiceId);return e&&Be(e,a.toPort)}return i.nodes.find(e=>e.id===a.toServiceId)?.resolvedType}function Ve(e){let t=(n,r)=>{let i=e[n];for(let a=n+1;a<e.length;a++)if(e[a].fromServiceId===i.toServiceId)return e[a].op?.access!==`forward`||r.has(a)?e[a]:(r.add(a),t(a,r)??e[a])};e.forEach((e,n)=>{if(e.op?.access!==`forward`)return;let r=t(n,new Set([n]));r&&r.op?.access!==`forward`&&r.access&&(e.access=r.access)})}var He={B:1,KB:1e3,MB:1e6,GB:1e9,TB:0xe8d4a51000};function Ue(e){let t=/^(\d+(?:\.\d+)?)([A-Za-z]*)$/.exec(e);if(!t)return{error:`Expected a payload size after ~, e.g. ~2MB, ~500KB or ~1.5GB${e?`, not '~${e}'`:``}`};let n=He[t[2]];if(n===void 0)return{error:t[2]?`Unknown size unit '${t[2]}' in '~${e}'; use B, KB, MB, GB or TB`:`'~${e}' needs a unit: B, KB, MB, GB or TB`};let r=Math.round(Number(t[1])*n);return r<=0?{error:`A payload size must be more than 0, not '~${e}'`}:{value:r}}function We(e,t,n){if(e||n?.type===`queue`||n?.type===`broker`)return`MESSAGING`;if(!t)return`OTHER`;switch(n?.techStack){case`GraphQL`:return`GRAPHQL`;case`gRPC`:return`GRPC`;case`SOAP API`:return`SOAP`;default:return`REST`}}function Q(e){let t=e.trim();return t.length>=2&&t.startsWith(`"`)&&t.endsWith(`"`)?t.slice(1,-1):t}function $(e){switch(e.kind){case`string`:return`string "${e.value}"`;case`tech`:return`[${e.value}]`;case`team`:return`@${e.value}`;case`tag`:return`tag '.${e.value}'`;case`label`:return`':'`;case`lbrace`:case`rbrace`:case`comma`:case`arrow`:return`'${e.value}'`;default:return`'${e.value}'`}}export{w as a,C as c,Ue as i,S as l,W as n,ae as o,Ae as r,T as s,F as t};