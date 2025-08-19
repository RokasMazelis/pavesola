import { createContext, useContext, useState } from "react";
import { Scene } from "three";

// Define context type
interface SceneContextType {
    scene: Scene | null;
    setScene: (scene: any) => void;
}

// Create Context
const SceneContext = createContext<SceneContextType | undefined>(undefined);

// Custom Hook
export function useScene() {
    const context = useContext(SceneContext);
    if (!context) {
        throw new Error("useScene must be used within a SceneProvider");
    }
    return context;
}

// Context Provider
export function SceneProvider({ children }: { children: React.ReactNode }) {
    const [scene, setScene] = useState<Scene | null>(null);

    return (
        <SceneContext.Provider value={{ scene, setScene }}>
            {children}
        </SceneContext.Provider>
    );
}
