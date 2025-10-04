Reference attributes analysis:
================================
Include.Namespace: subcategory='NO SUBCATEGORY', targets=[Schema]
IncludeAnnotations.TermNamespace: subcategory='NO SUBCATEGORY', targets=[Schema]
IncludeAnnotations.TargetNamespace: subcategory='NO SUBCATEGORY', targets=[Schema]
Term.BaseTerm: subcategory='NO SUBCATEGORY', targets=[Term]
FunctionImport.EntitySet: subcategory='container-relative', targets=[EntitySet, Singleton]
Annotation.Term: subcategory='NO SUBCATEGORY', targets=[Term]

EnumType.UnderlyingType: subcategory='NO SUBCATEGORY', targets=[PrimitiveType, EnumType]
TypeDefinition.UnderlyingType: subcategory='NO SUBCATEGORY', targets=[PrimitiveType, EnumType]

Term.Type: subcategory='NO SUBCATEGORY',       targets=[EntityType, ComplexType, EnumType, TypeDefinition, PrimitiveType]
Parameter.Type: subcategory='NO SUBCATEGORY',  targets=[EntityType, ComplexType, EnumType, TypeDefinition, PrimitiveType]
Property.Type: subcategory='NO SUBCATEGORY',   targets=[EntityType, ComplexType, EnumType, TypeDefinition, PrimitiveType]
ReturnType.Type: subcategory='NO SUBCATEGORY', targets=[EntityType, ComplexType, EnumType, TypeDefinition, PrimitiveType]


ComplexType.BaseType: subcategory='absolute', targets=[ComplexType]
EntityContainer.Extends: subcategory='absolute', targets=[EntityContainer]
EntityType.BaseType: subcategory='absolute', targets=[EntityType]
ActionImport.Action: subcategory='absolute', targets=[Action]
ActionImport.EntitySet: subcategory='absolute', targets=[EntitySet, Singleton]
EntitySet.EntityType: subcategory='absolute', targets=[EntityType]
FunctionImport.Function: subcategory='absolute', targets=[Function]
NavigationProperty.Type: subcategory='absolute', targets=[EntityType, ComplexType, EnumType, TypeDefinition, PrimitiveType]
Singleton.Type: subcategory='absolute', targets=[EntityType, ComplexType, EnumType, TypeDefinition, PrimitiveType]
