"use client";

import { useState } from "react";
import Check from "@icons/check";

const Checkbox =({ label , initialValue = false})=>{
    const [checked, setChecked] = useState(initialValue);

    return(
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setChecked(!checked)}>
            <div className={`w-5 h-5 border-2 border-gray-400 rounded ${checked ? 'bg-blue-500 border-blue-500' : 'bg-white'}`}>
                {checked && <Check/>}
            </div>
            <span className="text-gray-700">{label}</span>
        </div>
    );
};

export default Checkbox;
