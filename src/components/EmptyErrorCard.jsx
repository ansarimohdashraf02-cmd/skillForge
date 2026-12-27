import React from 'react'
import {AlertCircle} from 'lucide-react'

const EmptyErrorCard = (props) => {

    if (!props.isOpen) {
        return null
    }

    return (
        <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg border text-xs font-medium bg-[#FDF2F0] border-[#E8B4AA] text-[#B84A39] dark:bg-[#3A1F1B] dark:border-[#6E342C] dark:text-[#E88B7A]">
            <div className="flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{props.error}</span>
            </div>

            <button
                type="button"
                onClick={() => props.setError(false)}
                className="px-2.5 py-1 rounded-md font-semibold cursor-pointer bg-[#B84A39] text-[#FAF7F2] hover:bg-[#B84A39]/90 dark:bg-[#E88B7A] dark:text-[#3A1F1B] dark:hover:bg-[#E88B7A]/90 transition-colors shrink-0"
                >
                OK
            </button>
        </div>
    )  
}

export default EmptyErrorCard

