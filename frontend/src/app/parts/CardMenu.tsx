import React, { useCallback, useState } from 'react';
import { Ellipsis, Pencil, Trash2 } from 'lucide-react';
import { IconButton, MenuItem, Popover } from '../ui';

/** Edit and delete for one record. */
export const CardMenu: React.FC<{ name: string; onEdit: () => void; onDelete: () => void }> = ({ name, onEdit, onDelete }) => {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <Popover
      open={open}
      onClose={close}
      className="w-40 p-1.5"
      trigger={
        <IconButton label={`Options for ${name}`} aria-expanded={open} onClick={() => setOpen((v) => !v)} className="-mr-2 -mt-1">
          <Ellipsis className="h-[18px] w-[18px]" />
        </IconButton>
      }
    >
      <MenuItem icon={Pencil} onClick={() => { close(); onEdit(); }}>Edit</MenuItem>
      <MenuItem icon={Trash2} tone="danger" onClick={() => { close(); onDelete(); }}>Delete</MenuItem>
    </Popover>
  );
};
