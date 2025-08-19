# Pavesola Project Guidelines

## Project Overview
Pavesola is a React TypeScript application for configuring and visualizing outdoor structures such as pergolas, pavilions, and carports. Users can customize dimensions, colors, walls, and additional features while seeing a real-time 3D visualization of their configuration.

## Project Structure
- `/src`: Source code
  - `/components`: React components by feature
    - `/App`: Main application component and context providers
    - `/Carousel`: 3D visualization components
    - `/Footer`: Navigation and action buttons
    - `/InteriorPreview`: Interior visualization
    - `/LengthInterval`: Dimension selection
    - `/Menu`: Navigation menu
    - `/Option`: Reusable option selector (text, color, image, numeric)
    - `/PhotoNumeric`: Image selection with numeric input
    - `/Preview`: 3D preview components
    - `/ProductDetails`: Detailed product configuration
    - `/ProductsPage`: Product catalog grid
    - `/Settings`: Configuration UI components
    - `/Slideshow`: Image slideshow
    - `/Summary`: Order summary components
    - `/TextNumeric`: Text selection with numeric input
    - `/WallSelector`: Wall configuration
  - `/data.ts`: Configuration data for models and options
  - `/utils.ts`: Utility functions
- `/public`: Static assets
  - `/pergola`: 3D models for different pergola types
  - `/lighting`: Lighting option images
  - `/walls`: Wall option images
  - `/interiors`: Interior option images

## Key Features
- Product catalog with multiple structure models:
  - Carport, Technic Pro, Technic New, Essential, Cubic
  - Elegancy, Flat, Light, Simple, Wave, Fix
  - Shutters, Screen Roller Blinds, Glass system
- Customizable dimensions with standard and custom size options
- Wall configuration (zip screeners, shutters, glass)
- Color selection for different structure parts
- Additional features (lighting, IR heaters, car charging stations, solar panels)
- Real-time 3D visualization
- Individual inquiry support for custom dimensions

## Application Flow
1. Product selection from catalog (ProductsPage)
2. Product details and initial configuration (ProductDetails)
3. Step-by-step configuration process:
   - Model selection
   - Dimension configuration
   - Color selection
   - Wall configuration
   - Additional features
4. Summary and order submission

## Development Guidelines
- Built with Create React App and TypeScript
- Uses Material-UI for UI components
- Three.js and React Three Fiber for 3D visualization
- React Router for navigation
- Context API for state management
- Run `npm start` to start development server
- Run `npm test` to run tests
- Run `npm run build` to create production build

## Key Components

### Core Components
- **App**: Main application component with context providers for global state
- **ProductsPage**: Displays grid of available products with images and prices
- **ProductDetails**: Detailed product view with configuration options
- **Settings**: Renders configuration options for the current step
- **Preview**: Displays 3D preview of the configured structure
- **Summary**: Shows order summary and final configuration

### UI Components
- **Option**: Versatile component for different option types (text, color, image)
- **PhotoNumeric/TextNumeric**: Combines option selection with numeric input
- **LengthInterval**: Component for selecting dimensions with validation
- **WallSelector**: Complex component for wall configuration
- **Footer**: Navigation and action buttons for the configuration process
- **InteriorPreview**: Displays interior visualization

### 3D Visualization
- **3DViewer**: Core component for 3D model rendering and interaction
- Uses Three.js and React Three Fiber
- Handles model loading, color changes, and camera controls

## Working with the Project
- Maintain the structure of configuration data in `data.ts`
- Ensure 3D models and assets are properly referenced
- Preserve the step-by-step configuration flow
- Test with different configuration options
- Verify individual inquiry functionality for custom dimensions

## Testing
1. Run development server with `npm start`
2. Test the complete configuration flow
3. Verify 3D visualization updates correctly
4. Check individual inquiry functionality

## Building
Run `npm run build` to create a production build before submitting changes.