"use client";

import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Card, CardContent } from '@/components/ui/card';
import { MessageSquare } from 'lucide-react';

const TextNode: React.FC<NodeProps> = ({ data }) => {
  return (
    <Card className="w-64 shadow-lg border-primary/40 rounded-lg">
      <div className="flex items-center p-2 bg-primary/10 rounded-t-lg">
        <MessageSquare className="w-4 h-4 mr-2 text-primary" />
        <p className="text-sm font-bold text-primary">Send Message</p>
      </div>
      <CardContent className="p-3 bg-card rounded-b-lg">
        <p className="text-sm text-foreground break-words whitespace-pre-wrap">{data.label || 'Text message'}</p>
      </CardContent>
      <Handle
        type="target"
        position={Position.Left}
        id="target"
        className="!w-3 !h-3 !bg-primary"
        isConnectable={true}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="source"
        className="!w-3 !h-3 !bg-primary"
        isConnectable={true}
      />
    </Card>
  );
};

export default memo(TextNode);
