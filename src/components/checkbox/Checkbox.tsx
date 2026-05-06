"use client";

import { useState } from "react";
import Check from "@icons/Check";
import { CheckboxProps } from "@type/components/checkbox";

const Checkbox = ({ label, initialValue = false, ...props }: CheckboxProps) => {
    const [checked, setChecked] = useState(initialValue);

   return (

        <div 
            className="flex items-center space-x-2 cursor-pointer select-none" 
            onClick={() => setChecked(!checked)}
        >
            <div className={`
                flex items-center justify-center 
                w-5 h-5 border-2 rounded transition-colors
                ${checked ? 'bg-primary border-primary' : 'bg-white border-gray-400'}
            `}>
                {checked && (
                    <div className="flex items-center justify-center text-white">
                        <Check />
                    </div>
                )}
            </div>
            
            {label && <span className="text-secondary">{label}</span>}
            
            <input 
                type="checkbox" 
                className="hidden" 
                checked={checked} 
                readOnly 
                {...props} 
            />
        </div>


   );
};


export default Checkbox;