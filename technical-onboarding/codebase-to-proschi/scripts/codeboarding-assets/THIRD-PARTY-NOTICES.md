# Native graph UI assets

The CodeBoarding HTML renderer at revision `cc58b034710d84a0c053dbaf639cdf2501f01bb5`
emits the three pinned URLs below.  This package makes byte-identified local
copies so a reader can render the graphs without the graph CDN.  Their order
and the renderer-generated HTML are otherwise unchanged.

| Asset | Version | License | Original renderer URL |
| --- | --- | --- | --- |
| dagre | 0.8.5 | MIT; original banner retained in the file | https://unpkg.com/dagre@0.8.5/dist/dagre.min.js |
| cytoscape | 3.23.0 | MIT; original banner retained in the file | https://unpkg.com/cytoscape@3.23.0/dist/cytoscape.min.js |
| cytoscape-dagre | 2.4.0 | MIT; full text in `cytoscape-dagre-2.4.0-LICENSE.txt` | https://unpkg.com/cytoscape-dagre@2.4.0/cytoscape-dagre.js |

`CodeBoarding-LICENSE.txt` is the unmodified native CodeBoarding MIT license
from the renderer checkout. The shared helper package’s
`scripts/codeboarding-assets.json` checks each bundled asset’s SHA-256; versions
and original renderer URLs are listed above. This is a presentation-only
substitution.

`cytoscape-dagre-2.4.0-LICENSE.txt` is copied byte for byte from `package/LICENSE`
in the published [cytoscape-dagre 2.4.0 npm archive](https://registry.npmjs.org/cytoscape-dagre/-/cytoscape-dagre-2.4.0.tgz).
The archive was verified against the npm registry’s SHA-512 integrity value.

