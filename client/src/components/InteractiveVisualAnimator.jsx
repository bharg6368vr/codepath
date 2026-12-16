import React, { useState, useEffect } from 'react';

const LANGUAGE_CONFIGS = {
  python: {
    name: 'Python',
    icon: '🐍',
    varBadge: 'Dynamic Object Binding',
    types: ['int', 'str', 'bool', 'list'],
    initialVars: [
      { name: 'score', type: 'int', val: '100', address: '0x10A4B0', meta: 'id: 435211 (immutable)' },
      { name: 'player_name', type: 'str', val: '"Alex"', address: '0x10A4F8', meta: 'id: 435296 (immutable)' },
      { name: 'is_active', type: 'bool', val: 'True', address: '0x10A540', meta: 'id: 435340 (singleton)' },
      { name: 'skills', type: 'list', val: "['code', 'algo']", address: '0x10A590', meta: 'id: 435420 (mutable)' }
    ],
    loopCode: 'for fruit in basket:\n    print(f"Processing: {fruit}")',
    loopLangBadge: 'Python for-in Iterator',
    loopItems: ['🍎 Apple', '🍌 Banana', '🍒 Cherry', '🍇 Grape'],
    modelTitle: 'Python Object References & Alias Model',
    modelDesc: 'Variables in Python are names bound to objects in heap memory. Multiple variables can point to the same object!',
    modelSnippet: 'a = [10, 20]\nb = a  # b references the same list!\nb.append(30)  # Mutates the shared object',
    modelSlots: [
      { label: 'list_obj', address: '0x10A590', value: '[10, 20, 30]', note: 'Shared Heap Object' },
      { label: 'dict_obj', address: '0x10A620', value: '{"level": 5}', note: 'Hash Map Table' },
      { label: 'tuple_obj', address: '0x10A6B0', value: '(1920, 1080)', note: 'Immutable Tuple' }
    ],
    stackFrames: ['module_global()', 'load_dataset()', 'parse_features()'],
    stackNote: 'Python Call Stack & Scope Resolution (LEGB: Local → Enclosing → Global → Built-in)'
  },

  java: {
    name: 'Java',
    icon: '☕',
    varBadge: 'JVM Stack & Heap Typed Allocation',
    types: ['int', 'String', 'boolean', 'double'],
    initialVars: [
      { name: 'score', type: 'int', val: '100', address: 'Stack [0x04]', meta: 'Primitive (4 bytes on Stack)' },
      { name: 'playerName', type: 'String', val: '"Alex"', address: 'Heap [0x7A01]', meta: 'Reference -> String Pool' },
      { name: 'isPassed', type: 'boolean', val: 'true', address: 'Stack [0x08]', meta: 'Primitive (1 byte on Stack)' },
      { name: 'scores', type: 'ArrayList', val: '[95, 88, 100]', address: 'Heap [0x7B10]', meta: 'Heap Object reference' }
    ],
    loopCode: 'for (String fruit : basket) {\n    System.out.println("Processing: " + fruit);\n}',
    loopLangBadge: 'Java Enhanced for-each Loop',
    loopItems: ['🍎 Apple', '🍌 Banana', '🍒 Cherry', '🍇 Grape'],
    modelTitle: 'JVM Memory: Stack vs Heap & Garbage Collection',
    modelDesc: 'Primitives live on the thread Stack. Objects live in Heap memory and are managed by the JVM Garbage Collector.',
    modelSnippet: 'User u = new User("Alex"); // u holds heap reference 0x7A01\nu = null; // Object eligible for Mark & Sweep GC!',
    modelSlots: [
      { label: 'UserInstance', address: '0x7A01', value: 'User{name="Alex"}', note: 'Heap: Young Gen (Eden)' },
      { label: 'OrderList', address: '0x7B10', value: 'ArrayList[count=3]', note: 'Heap: Tenured / Old Gen' },
      { label: 'ConfigData', address: '0x7C00', value: 'AppConfig{debug=true}', note: 'Heap: Metaspace Reference' }
    ],
    stackFrames: ['main(String[] args)', 'calculateScore()', 'validateInput()'],
    stackNote: 'JVM Call Stack: Each thread has its own Stack with local variable tables & operand stacks'
  },

  cpp: {
    name: 'C++',
    icon: '⚙️',
    varBadge: 'C++ RAII, Values & References',
    types: ['int', 'std::string', 'bool', 'double'],
    initialVars: [
      { name: 'score', type: 'int', val: '100', address: '0x7FFEE0', meta: 'sizeof: 4 bytes (Stack)' },
      { name: 'playerName', type: 'std::string', val: '"Alex"', address: '0x7FFEE4', meta: 'SSO / Heap buffer' },
      { name: 'isAlive', type: 'bool', val: 'true', address: '0x7FFF00', meta: 'sizeof: 1 byte (Stack)' },
      { name: 'refScore', type: 'int&', val: 'alias(&score)', address: '0x7FFEE0', meta: 'Zero-overhead Reference' }
    ],
    loopCode: 'for (const auto& fruit : basket) {\n    std::cout << "Processing: " << fruit << \'\\n\';\n}',
    loopLangBadge: 'C++17 Range-Based for Loop',
    loopItems: ['🍎 Apple', '🍌 Banana', '🍒 Cherry', '🍇 Grape'],
    modelTitle: 'C++ Pointers, References & RAII Lifecycle',
    modelDesc: 'C++ gives direct control over memory. Pointers store addresses, references are zero-cost aliases, and destructors free resources automatically.',
    modelSnippet: 'int val = 42;\nint* ptr = &val;  // Pointer holds address of val\nint& ref = val;   // Reference aliases val without copying',
    modelSlots: [
      { label: 'val_x', address: '0x7FFEE0', value: '42', note: 'Stack Lvalue' },
      { label: 'heap_buf', address: '0x00A520', value: 'int[1024]', note: 'Allocated via std::make_unique' },
      { label: 'vector_cap', address: '0x00A5F0', value: 'capacity: 16', note: 'std::vector dynamic buffer' }
    ],
    stackFrames: ['main()', 'renderFrame()', 'computePhysics()'],
    stackNote: 'C++ Call Stack & RAII: When stack frames pop, all local destructors run deterministically'
  },

  c: {
    name: 'C',
    icon: '🔧',
    varBadge: 'C Raw Memory & Byte Architecture',
    types: ['int', 'char[]', 'float', 'void*'],
    initialVars: [
      { name: 'score', type: 'int', val: '100', address: '0x7FFF10', meta: '4 bytes (hex: 0x00000064)' },
      { name: 'grade', type: 'char', val: "'A'", address: '0x7FFF14', meta: '1 byte (ASCII: 65)' },
      { name: 'name', type: 'char[5]', val: '"Alex\\0"', address: '0x7FFF15', meta: '5 bytes (null-terminated)' },
      { name: 'ptr', type: 'int*', val: '&score', address: '0x7FFF20', meta: '8-byte pointer -> 0x7FFF10' }
    ],
    loopCode: 'for (int i = 0; i < 4; i++) {\n    printf("Item %d: %s\\n", i, items[i]);\n}',
    loopLangBadge: 'C Standard for-loop with Pointer Indexing',
    loopItems: ['🍎 Apple', '🍌 Banana', '🍒 Cherry', '🍇 Grape'],
    modelTitle: 'C Direct Pointer Dereferencing & Memory Addresses',
    modelDesc: 'In C, memory is a flat array of addressable bytes. The & operator gets an address; the * operator dereferences to read/write.',
    modelSnippet: 'int x = 42;\nint* p = &x;     // p stores address 0x7FFF10\n*p = 99;         // Directly writes 99 into x\'s memory!',
    modelSlots: [
      { label: 'x', address: '0x7FFF10', value: '42', note: 'Stack Variable' },
      { label: 'heap_block', address: '0x0028A0', value: 'malloc(64)', note: 'Heap: Must be free()\'d' },
      { label: 'stdout_buf', address: '0x7FFF80', value: 'FILE* stream', note: 'I/O Buffer' }
    ],
    stackFrames: ['main()', 'parse_tokens()', 'alloc_node()'],
    stackNote: 'C Stack Frames: Activation record containing return address, saved EBP/RBP & local variable offsets'
  }
};

export default function InteractiveVisualAnimator({ languageId = 'python', moduleTitle }) {
  const langKey = languageId?.toLowerCase() || 'python';
  const config = LANGUAGE_CONFIGS[langKey] || LANGUAGE_CONFIGS.python;

  const [animType, setAnimType] = useState('variables'); // 'variables' | 'loops' | 'memory' | 'stack'
  const [vars, setVars] = useState(config.initialVars);
  const [newVarName, setNewVarName] = useState('');
  const [newVarVal, setNewVarVal] = useState('');
  const [newVarType, setNewVarType] = useState(config.types[0]);

  // Loop Step State
  const [loopStep, setLoopStep] = useState(0);
  const maxSteps = config.loopItems.length;

  // Memory Model State
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(0);

  // Call Stack State
  const [callStack, setCallStack] = useState(config.stackFrames);

  // Sync state when languageId prop changes
  useEffect(() => {
    const nextCfg = LANGUAGE_CONFIGS[langKey] || LANGUAGE_CONFIGS.python;
    setVars(nextCfg.initialVars);
    setNewVarType(nextCfg.types[0]);
    setLoopStep(0);
    setSelectedSlotIdx(0);
    setCallStack(nextCfg.stackFrames);
  }, [langKey]);

  const addVariable = (e) => {
    e.preventDefault();
    if (!newVarName.trim() || !newVarVal.trim()) return;
    const randomHex = '0x7FF' + Math.floor(Math.random() * 899 + 100).toString(16).toUpperCase();
    setVars((prev) => [
      ...prev,
      {
        name: newVarName.trim(),
        type: newVarType,
        val: newVarVal.trim(),
        address: randomHex,
        meta: `User-allocated ${newVarType}`
      }
    ]);
    setNewVarName('');
    setNewVarVal('');
  };

  const stepLoop = () => {
    setLoopStep((prev) => (prev + 1) % (maxSteps + 1));
  };

  const pushStack = () => {
    const extraFns = [
      `${langKey}_execute()`,
      'validateConstraint()',
      'renderResult()',
      'finalizeTransaction()'
    ];
    const nextFn = extraFns[callStack.length % extraFns.length];
    if (callStack.length < 5) {
      setCallStack((prev) => [...prev, nextFn]);
    }
  };

  const popStack = () => {
    if (callStack.length > 1) {
      setCallStack((prev) => prev.slice(0, prev.length - 1));
    }
  };

  const activeSlot = config.modelSlots[selectedSlotIdx] || config.modelSlots[0];

  return (
    <div className="card p-6 my-6 animate-fade-in-up">
      {/* Header with Language-Specific Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#EFE5D5] pb-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs bg-[#FFF1E6] text-[#B8470B] border border-[#F47C2C]/35 px-3 py-0.5 rounded-full font-bold uppercase flex items-center gap-1.5">
              <span>{config.icon}</span>
              <span>{config.name} Visual Engine</span>
            </span>
            <span className="text-[10px] bg-[#FAF5EC] border border-[#E6DAC6] text-[#4A5262] px-2.5 py-0.5 rounded-full font-mono">
              {config.varBadge}
            </span>
          </div>
          <h3 className="font-display text-lg font-extrabold text-[#181C24]">
            Interactive Code &amp; Memory Simulation {moduleTitle ? `· ${moduleTitle}` : ''}
          </h3>
          <p className="text-xs text-[#6A7385] mt-0.5">
            Real-time visual demonstration of how <strong className="text-[#D95B16]">{config.name}</strong> handles memory, scopes, and execution.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap items-center gap-1 bg-[#FAF5EC] p-1.5 rounded-2xl border border-[#E6DAC6]">
          <button
            type="button"
            onClick={() => setAnimType('variables')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              animType === 'variables' ? 'bg-[#D95B16] text-white shadow-xs' : 'text-[#4A5262] hover:text-[#181C24]'
            }`}
          >
            <span>📦</span>
            <span>Variables &amp; Memory</span>
          </button>
          <button
            type="button"
            onClick={() => setAnimType('loops')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              animType === 'loops' ? 'bg-[#D95B16] text-white shadow-xs' : 'text-[#4A5262] hover:text-[#181C24]'
            }`}
          >
            <span>🔁</span>
            <span>Loop Steps</span>
          </button>
          <button
            type="button"
            onClick={() => setAnimType('memory')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              animType === 'memory' ? 'bg-[#D95B16] text-white shadow-xs' : 'text-[#4A5262] hover:text-[#181C24]'
            }`}
          >
            <span>🎯</span>
            <span>{langKey === 'python' ? 'Object Graph' : langKey === 'java' ? 'Heap & GC' : 'Pointers & Addresses'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAnimType('stack')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              animType === 'stack' ? 'bg-[#D95B16] text-white shadow-xs' : 'text-[#4A5262] hover:text-[#181C24]'
            }`}
          >
            <span>🥞</span>
            <span>Call Stack</span>
          </button>
        </div>
      </div>

      {/* --- TAB 1: VARIABLES & MEMORY --- */}
      {animType === 'variables' && (
        <div className="space-y-6">
          <div className="bg-[#FAF5EC] p-4 rounded-2xl border border-[#E6DAC6]">
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="font-mono font-bold text-[#D95B16] flex items-center gap-2">
                <span>🧠</span>
                <span>{config.name} RAM &amp; Object Allocations</span>
              </span>
              <span className="text-[#6A7385] text-[11px]">{vars.length} items allocated</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {vars.map((v, i) => (
                <div
                  key={i}
                  className="bg-white border border-[#E6DAC6] rounded-2xl p-4 shadow-xs hover:border-[#F47C2C] transition-transform hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between text-[11px] text-[#6A7385] border-b border-[#EFE5D5] pb-1.5 mb-2">
                    <span className="font-mono text-[#2563EB] font-bold">{v.address}</span>
                    <span className="bg-[#FFF1E6] text-[#B8470B] border border-[#F47C2C]/30 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold">
                      {v.type}
                    </span>
                  </div>
                  <div className="text-center py-1">
                    <div className="text-xs text-[#6A7385] font-mono">
                      name: <strong className="text-[#181C24]">{v.name}</strong>
                    </div>
                    <div className="text-lg font-bold font-mono text-[#D95B16] mt-1 truncate">
                      {v.val}
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-[#EFE5D5] text-[10px] text-[#6A7385] text-center font-mono">
                    {v.meta}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={addVariable} className="flex flex-wrap items-center gap-3 bg-[#FAF5EC] p-4 rounded-2xl border border-[#E6DAC6]">
            <span className="text-xs text-[#181C24] font-semibold">➕ Declare in {config.name}:</span>
            <select
              value={newVarType}
              onChange={(e) => setNewVarType(e.target.value)}
              className="field-input w-auto py-1.5 text-xs font-mono"
            >
              {config.types.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Name (e.g. userCount)"
              value={newVarName}
              onChange={(e) => setNewVarName(e.target.value)}
              className="field-input w-auto flex-1 min-w-[140px] py-1.5 text-xs font-mono"
            />
            <input
              type="text"
              placeholder="Value (e.g. 42)"
              value={newVarVal}
              onChange={(e) => setNewVarVal(e.target.value)}
              className="field-input w-auto flex-1 min-w-[120px] py-1.5 text-xs font-mono"
            />
            <button type="submit" className="btn-primary py-2 px-4 text-xs">
              Allocate in Memory
            </button>
          </form>
        </div>
      )}

      {/* --- TAB 2: LOOP ITERATION STEP-BY-STEP --- */}
      {animType === 'loops' && (
        <div className="space-y-6">
          <div className="bg-[#FAF5EC] p-5 rounded-2xl border border-[#E6DAC6] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-3">
              <span className="text-[10px] bg-[#EEF4FF] text-[#2563EB] border border-[#2563EB]/25 px-3 py-0.5 rounded-full font-bold uppercase">
                {config.loopLangBadge}
              </span>
              <pre className="text-xs font-mono text-emerald-300 bg-[#181C24] p-3.5 rounded-2xl leading-relaxed">
                <code>{config.loopCode}</code>
              </pre>

              <div className="pt-1 flex items-center gap-3">
                <button type="button" onClick={stepLoop} className="btn-primary py-2 px-5 text-xs">
                  Step Iteration ⏭️
                </button>
                <button type="button" onClick={() => setLoopStep(0)} className="btn-secondary py-2 px-4 text-xs">
                  Reset 🔄
                </button>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E6DAC6] min-w-[260px] text-center space-y-3 w-full md:w-auto">
              <div className="text-xs text-[#6A7385] font-bold uppercase tracking-wider">CPU Execution Register</div>
              <div className="flex items-center justify-center gap-2">
                <span className="text-xs text-[#4A5262]">Current Step:</span>
                <span className="text-2xl font-mono font-bold text-[#2563EB] bg-[#EEF4FF] px-4 py-1 rounded-xl border border-[#2563EB]/25">
                  {loopStep} / {maxSteps}
                </span>
              </div>
              <div className="text-xs">
                {loopStep < maxSteps ? (
                  <span className="text-[#15803D] font-semibold">
                    Active Element: <strong className="underline text-[#181C24]">{config.loopItems[loopStep]}</strong>
                  </span>
                ) : (
                  <span className="text-[#D95B16] font-semibold">🛑 Loop Finished! Iterator exhausted.</span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {config.loopItems.map((item, index) => {
              const isCurrent = loopStep === index;
              const isPast = loopStep > index;
              return (
                <div
                  key={index}
                  className={`p-4 rounded-2xl text-center border transition-all ${
                    isCurrent
                      ? 'bg-[#FFF1E6] border-[#D95B16] text-[#181C24] scale-103 shadow-md'
                      : isPast
                      ? 'bg-[#ECFDF3] border-[#15803D]/30 text-[#15803D]'
                      : 'bg-white border-[#E6DAC6] text-[#4A5262]'
                  }`}
                >
                  <div className="text-[10px] font-mono text-[#6A7385] mb-1">Index [{index}]</div>
                  <div className="text-base font-bold">{item}</div>
                  {isCurrent && <div className="text-[11px] font-bold text-[#D95B16] mt-2">👉 Now Processing</div>}
                  {isPast && <div className="text-[10px] text-[#15803D] font-semibold mt-2">Completed ✓</div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* --- TAB 3: LANGUAGE-SPECIFIC MEMORY ARCHITECTURE --- */}
      {animType === 'memory' && (
        <div className="bg-[#FAF5EC] p-5 rounded-2xl border border-[#E6DAC6] space-y-4">
          <div>
            <h4 className="font-display text-sm font-extrabold text-[#181C24] flex items-center gap-2">
              <span>{config.icon}</span>
              <span>{config.modelTitle}</span>
            </h4>
            <p className="text-xs text-[#4A5262] mt-1 leading-relaxed">{config.modelDesc}</p>
          </div>

          <pre className="text-xs font-mono text-emerald-300 bg-[#181C24] p-3.5 rounded-2xl overflow-x-auto">
            <code>{config.modelSnippet}</code>
          </pre>

          <div className="pt-2">
            <p className="text-xs text-[#6A7385] font-bold uppercase tracking-wider mb-3">
              Click a slot to inspect its physical structure:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {config.modelSlots.map((slot, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setSelectedSlotIdx(idx)}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                    selectedSlotIdx === idx
                      ? 'bg-[#FFF1E6] border-[#D95B16] shadow-xs'
                      : 'bg-white border-[#E6DAC6] hover:border-[#F47C2C]/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono mb-1">
                    <span className="text-[#181C24] font-bold">{slot.label}</span>
                    <span className="text-[#2563EB] font-semibold">{slot.address}</span>
                  </div>
                  <div className="text-sm font-mono text-[#D95B16] font-bold truncate">{slot.value}</div>
                  <div className="text-[10px] text-[#6A7385] mt-2">{slot.note}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E6DAC6] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-[#6A7385]">Inspecting: </span>
              <strong className="text-[#181C24] font-mono">{activeSlot.label}</strong>
              <span className="text-[#D4C3A8] mx-2">|</span>
              <span className="text-[#6A7385]">Address: </span>
              <strong className="text-[#2563EB] font-mono">{activeSlot.address}</strong>
            </div>
            <div className="text-[#15803D] font-bold bg-[#ECFDF3] px-3 py-1 rounded-full border border-[#15803D]/25">
              {activeSlot.note}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 4: CALL STACK & EXECUTION FRAMES --- */}
      {animType === 'stack' && (
        <div className="space-y-6">
          <div className="bg-[#FAF5EC] p-5 rounded-2xl border border-[#E6DAC6] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h4 className="font-display text-sm font-extrabold text-[#181C24] flex items-center gap-2">
                <span>🥞</span>
                <span>{config.name} Call Stack &amp; Frame Lifecycle</span>
              </h4>
              <p className="text-xs text-[#4A5262] mt-1">{config.stackNote}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={pushStack}
                disabled={callStack.length >= 5}
                className="btn-primary py-2 px-4 text-xs"
              >
                + Push Frame
              </button>
              <button
                type="button"
                onClick={popStack}
                disabled={callStack.length <= 1}
                className="btn-secondary py-2 px-4 text-xs"
              >
                - Pop Frame
              </button>
            </div>
          </div>

          <div className="max-w-md mx-auto space-y-2 py-2">
            <div className="text-center text-[10px] font-mono uppercase text-[#6A7385]">
              ▲ TOP OF STACK (Active Execution Frame)
            </div>
            {callStack.slice().reverse().map((frame, idx) => {
              const isTop = idx === 0;
              return (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    isTop
                      ? 'bg-[#FFF1E6] border-[#D95B16] text-[#181C24] font-bold shadow-sm'
                      : 'bg-white border-[#E6DAC6] text-[#4A5262]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[10px] text-[#6A7385]">Frame #{callStack.length - idx}</span>
                    <span className="font-bold text-[#D95B16]">{frame}</span>
                    <span
                      className={`text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                        isTop ? 'bg-[#D95B16] text-white' : 'bg-[#FAF5EC] text-[#6A7385]'
                      }`}
                    >
                      {isTop ? 'RUNNING' : 'WAITING'}
                    </span>
                  </div>
                </div>
              );
            })}
            <div className="text-center text-[10px] font-mono uppercase text-[#6A7385]">
              ▼ BOTTOM OF STACK (Process Entrypoint)
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
