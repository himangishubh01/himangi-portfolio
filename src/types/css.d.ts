// Lets TypeScript accept `import "./globals.css"` (a side-effect import with no exports).
// Newer TypeScript versions flag it as an error without this declaration.
declare module "*.css";
