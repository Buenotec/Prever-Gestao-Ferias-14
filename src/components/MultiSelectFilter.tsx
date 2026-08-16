import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, Check, X, CheckSquare, Square, RotateCcw } from 'lucide-react';

export interface MultiSelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface MultiSelectFilterProps {
  label: string;
  placeholder: string;
  options: MultiSelectOption[];
  selectedValues: string[];
  onChange: (selected: string[]) => void;
  isDark?: boolean;
  fontMono?: boolean;
}

export const MultiSelectFilter: React.FC<MultiSelectFilterProps> = ({
  label,
  placeholder,
  options,
  selectedValues = [],
  onChange,
  isDark = false,
  fontMono = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Filter options based on local search term inside dropdown
  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return options;
    const q = searchTerm.toLowerCase().trim();
    return options.filter(opt => 
      opt.label.toLowerCase().includes(q) || 
      opt.value.toLowerCase().includes(q) ||
      (opt.sublabel && opt.sublabel.toLowerCase().includes(q))
    );
  }, [options, searchTerm]);

  // Check if all visible filtered options are selected
  const isAllFilteredSelected = useMemo(() => {
    if (filteredOptions.length === 0) return false;
    return filteredOptions.every(opt => selectedValues.includes(opt.value));
  }, [filteredOptions, selectedValues]);

  // Toggle single item
  const handleToggleOption = (val: string) => {
    if (selectedValues.includes(val)) {
      onChange(selectedValues.filter(v => v !== val));
    } else {
      onChange([...selectedValues, val]);
    }
  };

  // Select all visible options
  const handleSelectAll = () => {
    const visibleValues = filteredOptions.map(o => o.value);
    const newSelected = Array.from(new Set([...selectedValues, ...visibleValues]));
    onChange(newSelected);
  };

  // Clear all selections for this filter
  const handleClearAll = () => {
    onChange([]);
  };

  // Formatted trigger text summary
  const triggerSummary = useMemo(() => {
    if (selectedValues.length === 0) {
      return placeholder;
    }
    if (selectedValues.length === 1) {
      const match = options.find(o => o.value === selectedValues[0]);
      return match ? match.label : selectedValues[0];
    }
    if (selectedValues.length === 2) {
      const labels = selectedValues.map(val => {
        const match = options.find(o => o.value === val);
        return match ? match.label : val;
      });
      return `${labels[0].slice(0, 12)}..., ${labels[1].slice(0, 12)}...`;
    }
    return `${selectedValues.length} selecionados`;
  }, [selectedValues, options, placeholder]);

  return (
    <div className="relative w-full" ref={containerRef}>
      {/* Field Title Label */}
      <div className="flex items-center justify-between mb-1">
        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          {label}
        </label>
        {selectedValues.length > 0 && (
          <span className="text-[10px] font-extrabold text-blue-500 bg-blue-500/10 px-1.5 py-0.2 rounded">
            {selectedValues.length} selecionado{selectedValues.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Main Trigger Button */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-2.5 py-2 text-xs border rounded-xl flex items-center justify-between cursor-pointer transition-all select-none ${
          fontMono ? 'font-mono' : ''
        } ${
          selectedValues.length > 0
            ? isDark 
              ? 'bg-blue-950/40 border-blue-500/60 text-blue-200' 
              : 'bg-blue-50/80 border-blue-400 text-blue-900 shadow-2xs'
            : isDark 
              ? 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-700' 
              : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
        }`}
      >
        <span className="truncate pr-2 font-medium">
          {triggerSummary}
        </span>

        <div className="flex items-center gap-1 shrink-0">
          {selectedValues.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleClearAll();
              }}
              title="Limpar seleção deste filtro"
              className="p-0.5 rounded-full hover:bg-rose-500/20 hover:text-rose-400 text-slate-400 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-blue-500' : ''
          }`} />
        </div>
      </div>

      {/* Dropdown Popover Menu */}
      {isOpen && (
        <div className={`absolute left-0 right-0 mt-1.5 z-50 rounded-2xl border shadow-2xl p-3 min-w-[240px] max-w-[340px] transition-all animate-in fade-in zoom-in-95 duration-150 ${
          isDark 
            ? 'bg-slate-900 border-slate-800 text-white shadow-[0_10px_30px_rgba(0,0,0,0.8)]' 
            : 'bg-white border-slate-200 text-slate-900 shadow-xl'
        }`}>
          
          {/* Inner Search Bar */}
          <div className="relative mb-2.5">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Pesquisar ${label.toLowerCase()}...`}
              className={`w-full pl-8 pr-7 py-1.5 text-xs rounded-xl border outline-none transition-all ${
                isDark 
                  ? 'bg-slate-950 border-slate-800 text-white focus:border-blue-500' 
                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500'
              }`}
              autoFocus
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-2 text-slate-400 hover:text-slate-200 p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Action Toolbar: Select All / Clear All */}
          <div className={`flex items-center justify-between pb-2 mb-2 border-b text-[11px] ${
            isDark ? 'border-slate-800' : 'border-slate-100'
          }`}>
            <button
              type="button"
              onClick={handleSelectAll}
              className={`flex items-center gap-1 font-semibold transition-colors ${
                isAllFilteredSelected 
                  ? 'text-emerald-400' 
                  : isDark 
                    ? 'text-blue-400 hover:text-blue-300' 
                    : 'text-blue-600 hover:text-blue-700'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Selecionar Tudo</span>
            </button>

            <button
              type="button"
              onClick={handleClearAll}
              disabled={selectedValues.length === 0}
              className={`flex items-center gap-1 font-semibold transition-colors ${
                selectedValues.length === 0 
                  ? 'opacity-40 cursor-not-allowed text-slate-400' 
                  : 'text-rose-500 hover:text-rose-400'
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>Desmarcar Tudo</span>
            </button>
          </div>

          {/* List of Options with Checkboxes */}
          <div className="max-h-56 overflow-y-auto pr-1 space-y-0.5 custom-scrollbar">
            {filteredOptions.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-400">
                Nenhum resultado para "{searchTerm}"
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isChecked = selectedValues.includes(opt.value);
                return (
                  <label
                    key={opt.value}
                    onClick={() => handleToggleOption(opt.value)}
                    className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer select-none transition-colors ${
                      isChecked
                        ? isDark
                          ? 'bg-blue-950/60 text-blue-200 font-semibold'
                          : 'bg-blue-50 text-blue-900 font-semibold'
                        : isDark
                          ? 'hover:bg-slate-800/80 text-slate-300'
                          : 'hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <div className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                        isChecked 
                          ? 'bg-blue-500 border-blue-500 text-white' 
                          : isDark 
                            ? 'border-slate-700 bg-slate-950' 
                            : 'border-slate-300 bg-white'
                      }`}>
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div className="truncate">
                        <span className={`block truncate ${fontMono ? 'font-mono' : ''}`}>
                          {opt.label}
                        </span>
                        {opt.sublabel && (
                          <span className="block text-[10px] text-slate-400 truncate font-normal">
                            {opt.sublabel}
                          </span>
                        )}
                      </div>
                    </div>

                    {isChecked && (
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                    )}
                  </label>
                );
              })
            )}
          </div>

          {/* Footer Status Bar */}
          <div className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[10px] font-medium text-slate-400 ${
            isDark ? 'border-slate-800' : 'border-slate-100'
          }`}>
            <span>
              {selectedValues.length} de {options.length} selecionados
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] transition-colors"
            >
              Concluído
            </button>
          </div>

        </div>
      )}
    </div>
  );
};
