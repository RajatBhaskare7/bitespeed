"use client";

import React, { useState, useEffect } from 'react';
import type { Node } from 'reactflow';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';

interface SettingsPanelProps {
  node: Node;
  updateNodeText: (nodeId: string, text: string) => void;
  clearSelection: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ node, updateNodeText, clearSelection }) => {
  const [text, setText] = useState(node.data.label);

  useEffect(() => {
    setText(node.data.label);
  }, [node]);

  const handleTextChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
       setText(event.target.value);
  };

  const handleBlur = () => {
    updateNodeText(node.id, text);
  };

  return (
    <div>
      <div className="flex items-center mb-6">
        <Button variant="ghost" size="icon" onClick={clearSelection} className="mr-2">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-xl font-semibold text-foreground">Settings</h2>
      </div>
      <div className="space-y-4">
        <div>
          <Label htmlFor="text-input" className="text-muted-foreground">Text</Label>
          <Textarea
            id="text-input"
            value={text}
            onChange={handleTextChange}
            onBlur={handleBlur}
            rows={5}
            className="mt-1"
            
          />
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
