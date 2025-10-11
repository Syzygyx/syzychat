# Molecular Visualization Implementation

## Overview

SyzyChat now includes comprehensive molecular visualization capabilities supporting both 2D and 3D molecular structures. This feature enables users to display chemical compounds, proteins, and ligand-protein dockings from various data sources.

## Features Implemented

### ✅ 2D Molecular Visualization
- Built-in SVG-based 2D molecular structure rendering
- Special support for limonene (with accurate cyclohexene ring structure)
- Generic molecule rendering for common compounds
- Clean, professional styling with labeled atoms and bonds

### ✅ 3D Molecular Visualization
- Integration support for 3Dmol.js library
- Interactive 3D viewer with rotation and zoom controls
- Fallback to informative placeholders when 3Dmol.js is not available
- Support for different molecular representations (stick, ball-and-stick, etc.)

### ✅ Data Source Support
1. **SMILES Strings**
   - Standard chemical notation for molecular structures
   - Example: `CC(=C)C1CCC(=C)CC1` (Limonene)

2. **PDB Files**
   - Protein Data Bank format
   - Support for both PDB IDs and file content
   - Ideal for protein structures and ligand-protein complexes

3. **UniProt Integration**
   - Direct integration with UniProt protein database
   - Load protein structures by UniProt ID
   - Automatic fetching of protein structural data

### ✅ Interactive Controls
- **2D/3D Toggle**: Switch between 2D and 3D views seamlessly
- **Auto-Rotation**: Enable continuous rotation for 3D structures
- **Zoom Controls**: Interactive zoom for detailed examination
- **Responsive Design**: Works on desktop and mobile devices

### ✅ User Interface
- Clean, modern design with rounded corners and shadows
- Header with molecule name and control buttons
- Information panel showing configuration details
- Hover effects and smooth transitions
- Dark mode compatible styling

## Usage

### Basic Usage

```javascript
const chat = new SyzyChat({
    enableMolecule: true
});

await chat.initialize();

// Render a molecule
const moleculeData = `
name: Limonene
type: 2d
source: smiles
smiles: CC(=C)C1CCC(=C)CC1
controls: true
`;

await chat.sendMessage(moleculeData, { type: 'molecule' });
```

### Configuration Options

Each molecular visualization accepts the following configuration:

- **name:** Display name for the molecule
- **type:** Visualization type (`2d` or `3d`)
- **source:** Data source (`smiles`, `pdb`, or `uniprot`)
- **smiles:** SMILES string (when source is `smiles`)
- **pdb:** PDB ID or content (when source is `pdb`)
- **uniprot:** UniProt ID (when source is `uniprot`)
- **controls:** Show/hide interactive controls (`true` or `false`)

### Example: Limonene (2D)

```javascript
const limonene = `
name: Limonene
type: 2d
source: smiles
smiles: limonene
controls: true
`;

const rendered = chat.processMessage(limonene, 'molecule');
document.getElementById('output').appendChild(rendered);
```

### Example: Protein-Ligand Docking (PDB)

```javascript
const proteinDocking = `
name: Hemoglobin
type: 3d
source: pdb
pdb: 1HHO
controls: true
`;

const rendered = chat.processMessage(proteinDocking, 'molecule');
document.getElementById('output').appendChild(rendered);
```

### Example: UniProt Protein

```javascript
const protein = `
name: Human Insulin
type: 3d
source: uniprot
uniprot: P01308
controls: true
`;

const rendered = chat.processMessage(protein, 'molecule');
document.getElementById('output').appendChild(rendered);
```

## Implementation Details

### Core Methods

#### `renderMolecule(content)`
Main rendering method that orchestrates the molecular visualization process.

#### `_parseMoleculeConfig(content)`
Parses the configuration string into a structured object.

#### `_createMoleculeViewer(config)`
Creates the complete viewer container with header, controls, and info panel.

#### `_createViewerControls(container, config)`
Generates interactive control buttons for the viewer.

#### `_renderMolecularStructure(viewerDiv, config)`
Dispatches to appropriate renderer based on type and availability of libraries.

#### `_render2DMolecule(viewerDiv, config)`
Renders 2D molecular structures using SVG.

#### `_render3DMolecule(viewerDiv, config)`
Renders 3D molecular structures using 3Dmol.js.

#### `_drawLimonene2D(svg, cx, cy)`
Special renderer for limonene with accurate structure.

#### `_drawGenericMolecule2D(svg, cx, cy, config)`
Generic 2D molecule renderer for common compounds.

#### `_renderMoleculePlaceholder(viewerDiv, config, missing3Dmol)`
Displays informative placeholder when 3D library is unavailable.

#### `_createInfoPanel(config)`
Creates information panel showing molecule details.

## Dependencies

### Required
- SyzyChat core library

### Optional (for enhanced functionality)
- **3Dmol.js** - For advanced 3D molecular visualization
  ```html
  <script src="https://3dmol.csb.pitt.edu/build/3Dmol-min.js"></script>
  ```

## CSS Styling

The molecular visualization uses the following CSS classes:

- `.syzychat-molecule-content` - Main container wrapper
- `.molecule-viewer-container` - Viewer container with styling
- `.molecule-controls` - Control buttons container
- `.molecule-toggle-btn` - 2D/3D toggle button
- `.molecule-rotate-btn` - Auto-rotation button
- `.molecule-viewer` - Main viewer area
- `.molecule-info` - Information panel

## Testing

### Node.js Tests
Run the automated tests:
```bash
node test-molecule-node.js
```

This validates:
- Module initialization
- Configuration parsing
- Render handler registration
- Helper method availability
- Multiple data sources

### Browser Tests
Open `test-molecule.html` in a browser to:
- View rendered 2D limonene structure
- Test 2D/3D toggle functionality
- See PDB and UniProt placeholders
- Interact with molecular controls

## Browser Compatibility

- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

All browsers must support:
- ES6 JavaScript
- SVG rendering
- CSS Grid and Flexbox
- DOM manipulation APIs

## Supported Molecules

### Pre-built 2D Structures
- **Limonene** - Terpene found in citrus fruits
- Generic cyclic and acyclic compounds

### Via External Libraries
- Any molecule with valid SMILES string
- Any protein/complex in PDB database
- Any protein in UniProt database

## Future Enhancements

Potential improvements for future versions:

1. **RDKit.js Integration** - For enhanced 2D structure generation from SMILES
2. **PubChem API** - Fetch molecules by name or CAS number
3. **ChEMBL Integration** - Access drug molecules and bioactivity data
4. **Animation Controls** - Timeline for molecular dynamics
5. **Surface Rendering** - Molecular surfaces and electrostatic potential
6. **Measurement Tools** - Bond lengths, angles, and distances
7. **Export Options** - Save as PNG, SVG, or PDB format
8. **Comparison View** - Side-by-side molecule comparison
9. **Annotation Tools** - Label atoms, bonds, and functional groups

## Examples in Production

The molecular visualization feature is demonstrated in:
- `example.html` - Comprehensive demo with all features
- `test-molecule.html` - Focused testing interface
- `README.md` - Documentation and usage examples

## Support

For issues or questions:
- GitHub Issues: https://github.com/Syzygyx/syzychat/issues
- Documentation: See README.md
- Example Code: See example.html

## License

Same as SyzyChat - ISC License

## Contributing

Contributions are welcome! Areas for improvement:
- Additional pre-built 2D structures
- Enhanced 3D rendering options
- New data source integrations
- Improved mobile experience
- Performance optimizations

## Acknowledgments

This implementation was inspired by:
- 3Dmol.js - Molecular visualization library
- PDB (Protein Data Bank) - Protein structure database
- UniProt - Protein sequence and functional information
- RDKit - Cheminformatics toolkit
