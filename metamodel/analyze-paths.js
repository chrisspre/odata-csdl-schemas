const fs = require('fs');

// Read the JSON file
const jsonContent = fs.readFileSync('odata-edm-structure.json', 'utf8');
const data = JSON.parse(jsonContent);

console.log('='.repeat(80));
console.log('PATH ATTRIBUTE ANALYSIS');
console.log('='.repeat(80));

// Find all path attributes
const pathAttributes = [];

for (const [elementName, element] of Object.entries(data.elements)) {
    if (element.attributes) {
        for (const [attributeName, attribute] of Object.entries(element.attributes)) {
            if (attribute.category === 'path') {
                pathAttributes.push({
                    element: elementName,
                    attribute: attributeName,
                    description: attribute.description,
                    subcategory: attribute.subcategory,
                    ref: attribute.ref
                });
            }
        }
    }
}

console.log(`\nFound ${pathAttributes.length} path attributes:\n`);

// Group by subcategory
const bySubcategory = {};
pathAttributes.forEach(attr => {
    const sub = attr.subcategory || 'undefined';
    if (!bySubcategory[sub]) {
        bySubcategory[sub] = [];
    }
    bySubcategory[sub].push(attr);
});

// Display by subcategory
for (const [subcategory, attrs] of Object.entries(bySubcategory)) {
    console.log(`\n${subcategory.toUpperCase()} (${attrs.length} attributes):`);
    console.log('-'.repeat(50));
    
    attrs.forEach(attr => {
        console.log(`• ${attr.element}.${attr.attribute}`);
        console.log(`  Description: ${attr.description}`);
        if (attr.ref) {
            console.log(`  Spec ref: ${attr.ref}`);
        }
        console.log();
    });
}

console.log('\n' + '='.repeat(80));
console.log('SUBCATEGORY DEFINITIONS FROM JSON:');
console.log('='.repeat(80));

if (data.attributeCategories.path && data.attributeCategories.path.subcategories) {
    for (const [key, def] of Object.entries(data.attributeCategories.path.subcategories)) {
        console.log(`\n${key}:`);
        console.log(`  Description: ${def.description}`);
        if (def.displayName) {
            console.log(`  Display Name: ${def.displayName}`);
        }
    }
} else {
    console.log('No path subcategories defined in JSON');
}