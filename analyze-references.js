const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./metamodel/odata-edm-structure.json', 'utf8'));

console.log('Reference attributes analysis:');
console.log('================================');

Object.entries(data.elements).forEach(([elementName, element]) => {
  if (element.attributes) {
    Object.entries(element.attributes).forEach(([attrName, attr]) => {
      if (attr.category === 'reference') {
        const subcategory = attr.subcategory || 'NO SUBCATEGORY';
        const targets = attr.targets ? attr.targets.join(', ') : 'NO TARGETS';
        console.log(`${elementName}.${attrName}: subcategory='${subcategory}', targets=[${targets}]`);
      }
    });
  }
});
