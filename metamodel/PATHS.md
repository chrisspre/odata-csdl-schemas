


### EntitySetPath relative to this Action/Function's binding parameter's type

Action.EntitySetPath attributes ✅ CORRECT as Relative Path
Function.EntitySetPath attributes ✅ CORRECT as Relative Path
    Resolves relative to the binding parameter context
    Used in bound operations to specify result entity set
    Path starts from the bound parameter

### NavigationPropertyPath relative to Navigation property's type

NavigationProperty.Partner ✅ CORRECT as Relative Path
    Path to partner navigation property
    Resolved relative to the target entity type
    Can include type cast segments

### NavigationPropertyPath relative to Target

NavigationPropertyBinding.Path ✅ CORRECT
    Navigation property path expression
    Resolved relative to the entity set/singleton being bound
    Can include complex property and containment navigation segments

### EntityContainerPath relative to parent's entity container.

NavigationPropertyBinding.Target ✅ CORRECT
    Target path to entity set/singleton
    Resolved relative to the entity container context
    Points to the destination of the navigation binding

### StructuralPropertyPath relative to parent EntityType

PropertyRef.Name ✅ CORRECT as Relative Path
    Path to structural property within entity type context
    Resolved relative to the entity type containing the key

### PropertyPath relative to parent EntityType

ReferentialConstraint.Property ✅ CORRECT
    Path to dependent property
    Resolved relative to the entity type containing the navigation property

### PropertyPath relative to parent navigation property's type

ReferentialConstraint.ReferencedProperty ✅ CORRECT
    Path to principal property
    Resolved relative to the target entity type of the navigation property
