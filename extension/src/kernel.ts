import { Kernel, KernelMessage } from '@jupyterlab/services';
import { IFrame } from './codegen/types';

/**
 * Lists the DataFrames in the kernel. It runs inside exec() with its own
 * namespace, so it leaves no variables behind. The Pyodide kernel counts every
 * execution, even those sent with store_history: false, so the first lines take
 * this one back out; otherwise Out[n] would run ahead of In [n].
 */
const PROBE = `exec('''# stats-lab-probe
import json, sys
history = ip.history_manager
if history.input_hist_raw and "stats-lab-probe" in history.input_hist_raw[-1]:
    ip.execution_count -= 1
    history.input_hist_raw.pop()
    history.input_hist_parsed.pop()
frames = []
pd = sys.modules.get("pandas")
if pd is not None and hasattr(pd, "DataFrame"):
    types = pd.api.types
    def kind(s):
        if types.is_bool_dtype(s): return "boolean"
        if types.is_numeric_dtype(s): return "number"
        if types.is_datetime64_any_dtype(s): return "date"
        return "text"
    for name, df in list(ip.user_ns.items()):
        if name.startswith("_") or not isinstance(df, pd.DataFrame): continue
        repeated = df.columns.duplicated(keep=False)
        columns, skipped = [], []
        for i, c in enumerate(df.columns):
            if repeated[i] or not isinstance(c, str):
                skipped.append(str(c))
            else:
                s = df.iloc[:, i]
                columns.append({"name": c, "kind": kind(s), "missing": int(s.isna().sum())})
        frames.append({"name": name, "rows": len(df), "columns": columns, "skipped": skipped})
print(json.dumps(frames))
''', {"ip": get_ipython()})`;

export async function readFrames(
  kernel: Kernel.IKernelConnection
): Promise<IFrame[]> {
  let text = '';
  const future = kernel.requestExecute({
    code: PROBE,
    silent: true,
    store_history: false,
    stop_on_error: false
  });
  future.onIOPub = msg => {
    if (KernelMessage.isStreamMsg(msg) && msg.content.name === 'stdout') {
      text += msg.content.text;
    }
  };
  const reply = await future.done;
  if (reply?.content.status !== 'ok') {
    throw new Error('stats-lab: the variable probe failed');
  }
  return JSON.parse(text);
}
