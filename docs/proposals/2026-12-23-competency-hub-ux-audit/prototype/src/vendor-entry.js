// The libraries the prototype uses, as one module: React 19.2.4 (core 5.3's version) and React Flow 13.1.0 (the plugin's).
import * as ReactNS from 'react';
export {createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
export {createRoot} from 'react-dom/client';
export {Background, BackgroundVariant, BaseEdge, ConnectionMode, EdgeToolbar, Handle, MiniMap, NodeToolbar, Position, ReactFlow, ReactFlowProvider,
    ViewportPortal, getSmoothStepPath, useConnection, useInternalNode, useNodesInitialized, useNodesState, useReactFlow, useUpdateNodeInternals, useViewport} from '@xyflow/react';
export const React = ReactNS;
