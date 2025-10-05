#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const Handlebars = require('handlebars');

/**
 * Generates an HTML documentation page from the OData EDM structure JSON
 */
class HtmlGenerator {
  constructor(jsonFilePath, templatePath) {
    this.jsonFilePath = jsonFilePath;
    this.templatePath = templatePath;
    this.data = null;
  }

  /**
   * Load the JSON data from file
   */
  loadData() {
    const content = fs.readFileSync(this.jsonFilePath, 'utf-8');
    this.data = JSON.parse(content);
  }

  /**
   * Calculate parent relationships by inverting the children relationships
   */
  calculateParents() {
    const parentMap = new Map();
    
    // Initialize all elements with empty parent arrays
    Object.keys(this.data.elements).forEach(elementName => {
      parentMap.set(elementName, []);
    });

    // For each element, add it as a parent to each of its children
    Object.entries(this.data.elements).forEach(([elementName, element]) => {
      if (element.children && element.children.length > 0) {
        element.children.forEach(childName => {
          const parents = parentMap.get(childName) || [];
          parents.push(elementName);
          parentMap.set(childName, parents);
        });
      }
    });

    return parentMap;
  }

  /**
   * Create a valid HTML ID from a name
   */
  makeId(name) {
    return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }

  /**
   * Collect which attributes use each subcategory for enhanced subcategory tables
   * @returns {Object} Nested object structure {category: {subcategory: [attributeInfo]}}
   * Each attributeInfo contains: {elementName, attrName, displayText, elementId}
   */
  collectSubcategoryUsage() {
    const usage = {};
    
    Object.entries(this.data.elements).forEach(([elementName, element]) => {
      if (element.attributes && typeof element.attributes === 'object') {
        Object.entries(element.attributes).forEach(([attrName, attr]) => {
          if (attr.category && attr.subcategory) {
            if (!usage[attr.category]) {
              usage[attr.category] = {};
            }
            if (!usage[attr.category][attr.subcategory]) {
              usage[attr.category][attr.subcategory] = [];
            }
            usage[attr.category][attr.subcategory].push({
              elementName,
              attrName,
              displayText: `${elementName}.${attrName}`,
              attributeId: `${this.makeId(elementName)}-${this.makeId(attrName)}` // Points to specific attribute
            });
          }
        });
      }
    });
    
    return usage;
  }

  /**
   * Prepare template data
   */
  prepareTemplateData() {
    const parentMap = this.calculateParents();
    
    // Prepare elements with enhanced data
    const elements = Object.entries(this.data.elements).map(([elementName, element]) => {
      const elementId = this.makeId(elementName);
      
      // Prepare children with IDs
      const children = (element.children || []).map(childName => ({
        name: childName,
        id: this.makeId(childName)
      }));
      
      // Prepare parents with IDs
      const parentNames = parentMap.get(elementName) || [];
      const parents = parentNames.map(parentName => ({
        name: parentName,
        id: this.makeId(parentName)
      }));
      
      // Prepare attributes with enhanced type information - handle both array and object formats
      let attributes = [];
      if (Array.isArray(element.attributes)) {
        // Legacy array format
        attributes = element.attributes.map(attr => {
          const attribute = {
            ...attr,
            specUrl: attr.ref ? this.data.metadata.baseUrl + attr.ref : null,
            symbols: attr.symbols || [],
            typeHtml: this.generateTypeHtml(attr)
          };
          return attribute;
        });
      } else if (element.attributes && typeof element.attributes === 'object') {
        // New object format
        attributes = Object.entries(element.attributes).map(([attrName, attr]) => {
          const attribute = {
            ...attr,
            name: attrName, // Add the name back for template
            id: `${elementId}-${this.makeId(attrName)}`, // Unique attribute ID for linking
            specUrl: attr.ref ? this.data.metadata.baseUrl + attr.ref : null,
            symbols: attr.symbols || [],
            typeHtml: this.generateTypeHtml(attr)
          };
          return attribute;
        });
      }
      
      return {
        ...element,
        name: elementName, // Add the name back for template
        id: elementId,
        children,
        parents,
        attributes
      };
    });
    
    // Collect subcategory usage for enhanced subcategory tables
    const subcategoryUsage = this.collectSubcategoryUsage();
    
    // Prepare attribute categories with enhanced data
    const attributeCategories = Object.entries(this.data.attributeCategories).map(([key, category]) => {
      let subcategories = [];
      if (Array.isArray(category.subcategories)) {
        // Legacy array format
        subcategories = category.subcategories.map(sub => ({
          ...sub,
          id: this.makeId(sub.name),
          usedBy: subcategoryUsage[key]?.[sub.name] || []
        }));
      } else if (category.subcategories && typeof category.subcategories === 'object') {
        // New object format
        subcategories = Object.entries(category.subcategories).map(([subName, sub]) => ({
          ...sub,
          name: subName, // Add the name back for template
          id: this.makeId(subName),
          usedBy: subcategoryUsage[key]?.[subName] || []
        }));
      }
      
      return {
        key,
        ...category,
        id: this.makeId(key),
        subcategories
      };
    });
    
    return {
      metadata: this.data.metadata,
      elements,
      attributeCategories
    };
  }

  /**
   * Generate the type HTML based on attribute category
   * 
   * DESIGN DECISION: Complex formatting logic is handled in JavaScript rather than Handlebars template
   * 
   * This approach keeps the template clean and readable while centralizing complex presentation logic
   * in testable JavaScript code. The alternative would be nested Handlebars conditionals and helpers
   * that would make the template much harder to read and maintain.
   * 
   * Complex logic handled here includes:
   * - Oxford comma formatting for multiple reference targets ("A, B, or C")
   * - HTML link generation with proper anchor IDs and escaping
   * - Conditional target type display for path attributes
   * - Fallback handling for edge cases
   * 
   * @param {Object} attr - The attribute object from JSON with category, subcategory, targets, etc.
   * @returns {string} HTML string for the Type column in attribute tables
   * 
   * Output patterns:
   * - Basic attributes → "Basic <link>subcategory</link>" (e.g., "Basic simple-identifier")
   * - Reference attributes → "Reference to <link>Target1</link>, <link>Target2</link>, or <link>Target3</link>"
   * - Path attributes → "Path <link>subcategory</link> → targetType" (e.g., "Path propertypath → property")
   */
  generateTypeHtml(attr) {
    if (attr.category === 'basic') {
      const subcategory = attr.subcategory || 'value';
      const subcategoryId = this.makeId(subcategory);
      return `Basic <a href="#subcategory-${subcategoryId}">${subcategory}</a>`;
    } else if (attr.category === 'reference') {
      // Reference attributes have no subcategories, only targets
      if (attr.targets && attr.targets.length > 0) {
        const links = attr.targets.map(target => {
          const targetId = this.makeId(target);
          return `<a href="#${targetId}">${target}</a>`;
        });
        
        // Format target links with Oxford comma and "or" for readability
        let linksText;
        if (links.length === 1) {
          linksText = links[0];
        } else if (links.length === 2) {
          linksText = `${links[0]} or ${links[1]}`;
        } else {
          linksText = links.slice(0, -1).join(', ') + ', or ' + links[links.length - 1];
        }
        
        return `Reference to ${linksText}`;
      }
      return 'Reference';
    } else if (attr.category === 'path') {
      // Path attributes: show subcategory display name with optional context
      const subcategory = attr.subcategory || '';
      if (subcategory) {
        const subcategoryId = this.makeId(subcategory);
        const subcategoryData = this.data.attributeCategories.path?.subcategories?.[subcategory];
        const displayName = subcategoryData?.displayName || subcategory;
        
        // Capitalize first letter for proper phrase
        const capitalizedDisplayName = displayName.charAt(0).toUpperCase() + displayName.slice(1);
        
        // Add context information in italics if available
        const contextInfo = attr.context ? ` <em>(resolved from ${attr.context})</em>` : '';
        
        return `<a href="#subcategory-${subcategoryId}">${capitalizedDisplayName}</a>${contextInfo}`;
      }
      // Fallback for path attributes without subcategory (shouldn't happen)
      return `<span class="type-path">path</span>`;
    }
    return attr.category || 'unknown';
  }

  /**
   * Get the display name for a subcategory
   */
  getSubcategoryDisplayName(category, subcategory) {
    const categoryData = this.data.attributeCategories[category];
    if (categoryData && categoryData.subcategories) {
      const subcategoryData = categoryData.subcategories[subcategory];
      return subcategoryData?.displayName || null;
    }
    return null;
  }

  /**
   * Register Handlebars helpers
   */
  registerHelpers() {
    // Helper to compare values
    Handlebars.registerHelper('eq', function(a, b) {
      return a === b;
    });
  }

  /**
   * Generate the complete HTML document
   */
  generate() {
    this.loadData();
    this.registerHelpers();
    
    // Load and compile template
    const templateContent = fs.readFileSync(this.templatePath, 'utf-8');
    const template = Handlebars.compile(templateContent);
    
    // Prepare data
    const templateData = this.prepareTemplateData();
    
    // Generate HTML
    const html = template(templateData);
    
    return html;
  }
}

/**
 * Main execution
 */
function main() {
  const args = process.argv.slice(2);
  const inputFile = args[0] || path.join(__dirname, 'odata-edm-structure.json');
  const templateFile = path.join(__dirname, 'template.hbs');
  const outputFile = args[1] || path.join(__dirname, 'odata-edm-structure.html');

  console.log('Generating HTML documentation...');
  console.log(`Input: ${inputFile}`);
  console.log(`Template: ${templateFile}`);
  console.log(`Output: ${outputFile}`);

  const generator = new HtmlGenerator(inputFile, templateFile);
  const html = generator.generate();

  fs.writeFileSync(outputFile, html, 'utf-8');
  console.log('Done! HTML documentation generated successfully.');
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { HtmlGenerator };
