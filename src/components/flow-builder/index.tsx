"use client";

import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  addEdge,
  Controls,
  Background,
  MiniMap,
  Node,
  Edge,
  Connection,
  ReactFlowInstance,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import NodesPanel from './nodes-panel';
import SettingsPanel from './settings-panel';
import TextNode from './text-node';
import { Save } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { PanelLeft } from 'lucide-react';

let id = 1;
const getId = () => `dndnode_${id++}`;
const flowKey = 'flow-bot-flow';

const FlowBuilder = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  const nodeTypes = useMemo(() => ({ textNode: TextNode }), []);

  useEffect(() => {
    const restoreFlow = () => {
      try {
        const flow = JSON.parse(localStorage.getItem(flowKey) || 'null');

        if (flow) {
          setNodes(flow.nodes || []);
          setEdges(flow.edges || []);
          if (flow.nodes && flow.nodes.length > 0) {
            const maxId = flow.nodes.reduce((acc: number, node: Node) => {
              const nodeIdNum = parseInt(node.id.split('_')[1], 10);
              return isNaN(nodeIdNum) ? acc : Math.max(acc, nodeIdNum);
            }, 0);
            id = maxId + 1;
          }
        }
      } catch (error) {
        console.error("Failed to parse flow from local storage", error);
      }
    };
    restoreFlow();
  }, [setNodes, setEdges]);
  
  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!reactFlowWrapper.current || !reactFlowInstance) return;

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const type = event.dataTransfer.getData('application/reactflow');

      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });
      const newNode: Node = {
        id: getId(),
        type,
        position,
        data: { label: `Text message ${id-1}` },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);
  
  const updateNodeText = (nodeId: string, text: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...node.data, label: text } };
        }
        return node;
      })
    );
    if (selectedNode && selectedNode.id === nodeId) {
      setSelectedNode(prev => prev ? ({ ...prev, data: { ...prev.data, label: text } }) : null);
    }
  };

  const isValidConnection = useCallback(
    (connection: Connection) => {
      return !edges.some(edge => edge.source === connection.source && edge.sourceHandle === connection.sourceHandle);
    },
    [edges]
  );

  const onSave = () => {
    if (reactFlowInstance) {
      if (nodes.length > 1) {
        const targetNodeIds = new Set(edges.map(edge => edge.target));
        const nodesWithEmptyTargets = nodes.filter(node => !targetNodeIds.has(node.id));

        if (nodesWithEmptyTargets.length > 1) {
          toast({
            title: "Error: Cannot Save Flow",
            description: "There is more than one node with an empty target handle.",
            variant: "destructive",
          });
          return;
        }
      }
      
      const flow = reactFlowInstance.toObject();
      localStorage.setItem(flowKey, JSON.stringify(flow));
      toast({
        title: "Flow Saved!",
        description: "Your flow has been successfully saved.",
      });
    }
  };
  
  const AsideContent = () => (
    <>
      {selectedNode ? (
        <SettingsPanel node={selectedNode} updateNodeText={updateNodeText} clearSelection={onPaneClick} />
      ) : (
        <NodesPanel />
      )}
    </>
  );

  return (
    <div className="flex flex-col h-full font-sans">
      <header className="flex items-center justify-between p-4 bg-card border-b">
        <div className="flex items-center gap-4">
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <PanelLeft className="h-5 w-5" />
                  <span className="sr-only">Toggle sidebar</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-4">
                <AsideContent />
              </SheetContent>
            </Sheet>
          </div>
          <h1 className="text-2xl font-bold text-primary">FlowBot</h1>
        </div>
        <Button onClick={onSave}><Save className="mr-2 h-4 w-4" /> Save Flow</Button>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-grow h-full" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            isValidConnection={isValidConnection}
            fitView
          >
            <Controls />
            <Background />
            <MiniMap />
          </ReactFlow>
        </div>
        <aside className="hidden md:block w-96 border-l bg-card p-4 overflow-y-auto">
          <AsideContent />
        </aside>
      </div>
    </div>
  );
};

export default function FlowBuilderProvider() {
  return (
    <ReactFlowProvider>
      <FlowBuilder />
    </ReactFlowProvider>
  );
}
