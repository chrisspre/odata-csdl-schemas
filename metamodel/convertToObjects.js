#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Converts the OData EDM structure JSON from array-based to object-based format
 */
function convertArraysToObjects(jsonPath) {
  console.log('Loading JSON file...');
  const content = fs.readFileSync(jsonPath, 'utf-8');
  const data = JSON.parse(content);
  
  console.log('Converting elements attributes arrays to objects...');
  
  // Convert each element's attributes from array to object
  Object.entries(data.elements).forEach(([elementName, element]) => {
    if (Array.isArray(element.attributes)) {
      const attributesObj = {};
      element.attributes.forEach(attr => {
        const attrName = attr.name;
        const { name, ...attrWithoutName } = attr; // Remove name property
        attributesObj[attrName] = attrWithoutName;
      });
      element.attributes = attributesObj;
      console.log(`  Converted ${elementName}: ${Object.keys(attributesObj).length} attributes`);
    }
  });
  
  console.log('Converting attributeCategories subcategories arrays to objects...');
  
  // Convert subcategories arrays to objects
  Object.entries(data.attributeCategories).forEach(([categoryName, category]) => {
    if (Array.isArray(category.subcategories)) {
      const subcategoriesObj = {};
      category.subcategories.forEach(sub => {
        const subName = sub.name;
        const { name, ...subWithoutName } = sub; // Remove name property
        subcategoriesObj[subName] = subWithoutName;
      });
      category.subcategories = subcategoriesObj;
      console.log(`  Converted ${categoryName}: ${Object.keys(subcategoriesObj).length} subcategories`);
    }
  });
  
  console.log('Writing converted JSON...');
  const outputPath = jsonPath.replace('.json', '-converted.json');
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf-8');
  
  console.log(`Conversion complete! Output written to: ${outputPath}`);
  return outputPath;
}

// Main execution
if (require.main === module) {
  const jsonPath = process.argv[2] || path.join(__dirname, 'odata-edm-structure.json');
  convertArraysToObjects(jsonPath);
}

module.exports = { convertArraysToObjects };
