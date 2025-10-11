# Molecular Visualization - Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Enable Molecular Visualization

```javascript
const chat = new SyzyChat({
    enableMolecule: true
});
await chat.initialize();
```

### Step 2: Define Your Molecule

```javascript
const molecule = `
name: Limonene
type: 2d
source: smiles
smiles: CC(=C)C1CCC(=C)CC1
controls: true
`;
```

### Step 3: Render It!

```javascript
await chat.sendMessage(molecule, { type: 'molecule' });
```

That's it! 🎉

---

## 📋 Quick Examples

### Example 1: Limonene (2D)
A terpene found in citrus fruits - displays a beautiful cyclohexene ring structure.

```javascript
const limonene2D = `
name: Limonene
type: 2d
source: smiles
smiles: CC(=C)C1CCC(=C)CC1
controls: true
`;

const rendered = chat.processMessage(limonene2D, 'molecule');
document.getElementById('output').appendChild(rendered);
```

**What you'll see:**
- 6-membered cyclohexene ring
- Methyl group (CH₃) at position 1
- Isopropenyl group [C=C(CH₃)₂] at position 4
- One double bond in the ring
- Toggle button to switch to 3D

---

### Example 2: Protein from PDB
Display protein structures and ligand-protein dockings.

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

**What you'll see:**
- Interactive 3D protein structure
- Rotation controls
- Zoom functionality
- Auto-rotate option

---

### Example 3: Protein from UniProt
Fetch proteins directly from the UniProt database.

```javascript
const insulin = `
name: Human Insulin
type: 3d
source: uniprot
uniprot: P01308
controls: true
`;

const rendered = chat.processMessage(insulin, 'molecule');
document.getElementById('output').appendChild(rendered);
```

---

## 🎮 Interactive Controls

### 2D View
- **Zoom**: Mouse wheel
- **Toggle to 3D**: Click the "3D" button

### 3D View
- **Rotate**: Click and drag
- **Zoom**: Mouse wheel
- **Auto-rotate**: Click the ⟳ button
- **Toggle to 2D**: Click the "2D" button

---

## 📊 Configuration Options

| Option | Values | Description |
|--------|--------|-------------|
| `name` | Any string | Display name for the molecule |
| `type` | `2d`, `3d` | Visualization type |
| `source` | `smiles`, `pdb`, `uniprot` | Data source |
| `smiles` | SMILES string | Molecule notation (for SMILES source) |
| `pdb` | PDB ID | Protein Data Bank identifier |
| `uniprot` | UniProt ID | UniProt database identifier |
| `controls` | `true`, `false` | Show/hide interactive controls |

---

## 🧪 Test It Now!

### Option 1: Browser Test
1. Open `test-molecule.html` in your browser
2. Click the test buttons
3. See the molecules render in real-time

### Option 2: Node.js Test
```bash
node test-molecule-node.js
```

### Option 3: Integration Demo
1. Open `example.html` in your browser
2. Scroll to "Molecular Visualization 🧬"
3. Try all three demo buttons

---

## 💡 Tips & Tricks

### Tip 1: Always Include Controls
```javascript
controls: true  // Makes it interactive!
```

### Tip 2: Use Descriptive Names
```javascript
name: Caffeine Molecule  // Better than "Molecule 1"
```

### Tip 3: Start with 2D
2D views load instantly and work without external libraries.

### Tip 4: For 3D, Include 3Dmol.js
```html
<script src="https://3dmol.csb.pitt.edu/build/3Dmol-min.js"></script>
```

### Tip 5: Test Different Molecules
```javascript
// Simple molecules
smiles: C         // Methane
smiles: CC        // Ethane
smiles: c1ccccc1  // Benzene

// Complex molecules
smiles: CC(=C)C1CCC(=C)CC1  // Limonene
pdb: 1ABC                    // Any PDB ID
uniprot: P12345              // Any UniProt ID
```

---

## 🔍 Troubleshooting

### Problem: Nothing renders
**Solution**: Check that `enableMolecule: true` is set

### Problem: 3D view shows placeholder
**Solution**: Include 3Dmol.js library in your HTML

### Problem: Toggle button doesn't work
**Solution**: Make sure `controls: true` is set

### Problem: Molecule looks wrong
**Solution**: Verify your SMILES string or PDB ID

---

## 📚 Learn More

- **API Reference**: See `README.md`
- **Implementation Details**: See `MOLECULAR_VISUALIZATION.md`
- **Visual Guide**: See `MOLECULAR_VISUALIZATION_VISUAL.md`
- **Complete Summary**: See `IMPLEMENTATION_SUMMARY.md`

---

## 🎯 Common Use Cases

### 1. Chemistry Education
Display molecular structures in educational content:
```javascript
const water = `name: Water\ntype: 2d\nsource: smiles\nsmiles: O\ncontrols: true`;
```

### 2. Drug Discovery
Show drug molecules and their targets:
```javascript
const drugTarget = `name: Drug-Protein Complex\ntype: 3d\nsource: pdb\npdb: 1XYZ\ncontrols: true`;
```

### 3. Research Presentations
Include interactive molecular models in presentations:
```javascript
const enzyme = `name: Active Site\ntype: 3d\nsource: uniprot\nuniprot: P12345\ncontrols: true`;
```

### 4. Documentation
Add molecular structures to API documentation:
```javascript
const example = `name: Example Compound\ntype: 2d\nsource: smiles\nsmiles: CC(C)C\ncontrols: true`;
```

---

## ✅ Checklist

Before you start:
- [ ] SyzyChat library loaded
- [ ] `enableMolecule: true` in config
- [ ] Test page ready (HTML with output div)
- [ ] 3Dmol.js loaded (optional, for 3D)

For each molecule:
- [ ] Name defined
- [ ] Type specified (2d or 3d)
- [ ] Source specified
- [ ] Data provided (SMILES/PDB/UniProt)
- [ ] Controls enabled (optional)

---

## 🚀 Ready to Go!

You now have everything you need to add molecular visualization to your chat application. Start with the simple examples above, then explore more complex molecules and proteins.

**Happy Visualizing!** 🧬✨

---

## Need Help?

- Check the examples in `example.html`
- Run the tests in `test-molecule.html`
- Read the full docs in `MOLECULAR_VISUALIZATION.md`
- Review the code in `syzychat.js` (search for `renderMolecule`)
