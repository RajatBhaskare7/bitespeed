"use client";

import React from 'react';
import { MessageSquare } from 'lucide-react';

const NodesPanel = () => {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 text-foreground">Nodes Panel</h2>
      <p className="text-sm text-muted-foreground mb-6">Drag and drop nodes to the canvas to build your flow.</p>
      <div
        className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-primary text-primary rounded-lg cursor-grab hover:bg-primary/10 transition-colors duration-200"
        onDragStart={(event) => onDragStart(event, 'textNode')}
        draggable
      >
        <MessageSquare className="w-10 h-10 mb-2" />
        <span className="font-medium">Message Node</span>
      </div>
    </div>
  );
};

export default NodesPanel;
