import { Contents } from '@jupyterlab/services';
import { PathExt } from '@jupyterlab/coreutils';
import {
  INotebookTracker,
  NotebookActions,
  NotebookPanel
} from '@jupyterlab/notebook';
import { ISignal, Signal } from '@lumino/signaling';
import { IFrame } from './codegen/types';
import { readFrames } from './kernel';

const SEARCH_DEPTH = 3;

/** What the forms need to know about the current notebook. */
export class SidebarModel {
  frames: IFrame[] = [];
  /** CSV files, as paths relative to the notebook. */
  files: string[] = [];
  failed = false;
  /** True until Python answers. JupyterLab loses cells that are run before. */
  starting = true;

  constructor(
    private tracker: INotebookTracker,
    private contents: Contents.IManager
  ) {
    tracker.currentChanged.connect(this.onNotebookChanged, this);
    NotebookActions.executed.connect((_, { notebook }) => {
      if (notebook === this.panel?.content) {
        this.scheduleFrames();
      }
    });
    contents.fileChanged.connect(() => void this.refreshFiles());
    this.onNotebookChanged();
  }

  get changed(): ISignal<this, void> {
    return this._changed;
  }

  get panel(): NotebookPanel | null {
    return this.tracker.currentWidget;
  }

  refresh(): void {
    void this.refreshFrames();
    void this.refreshFiles();
  }

  /** Add a code cell below the active one, without running it. */
  insert(code: string): void {
    const panel = this.panel;
    if (!panel) {
      return;
    }
    const notebook = panel.content;
    NotebookActions.insertBelow(notebook);
    if (notebook.activeCell?.model.type !== 'code') {
      NotebookActions.changeCellType(notebook, 'code');
    }
    notebook.activeCell?.model.sharedModel.setSource(code);
    void notebook.scrollToItem(notebook.activeCellIndex, 'smart');
    notebook.activate();
  }

  private onNotebookChanged(): void {
    this.frames = [];
    this.failed = false;
    this.starting = true;
    this._changed.emit();
    const panel = this.panel;
    if (panel && !this.watched.has(panel)) {
      this.watched.add(panel);
      const update = () => {
        if (panel === this.panel) {
          this.starting = true;
          this._changed.emit();
          this.scheduleFrames();
        }
      };
      panel.sessionContext.kernelChanged.connect(update);
      panel.sessionContext.statusChanged.connect((_, status) => {
        if (status === 'restarting' || status === 'autorestarting') {
          update();
        }
      });
    }
    this.refresh();
  }

  /** Several cells may finish together (Run All): read the variables once. */
  private scheduleFrames(): void {
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => void this.refreshFrames(), 100);
  }

  private async refreshFrames(): Promise<void> {
    const request = ++this.lastRequest;
    const panel = this.panel;
    let frames: IFrame[] = [];
    let failed = false;
    let starting = true;
    try {
      await panel?.sessionContext.ready;
      const kernel = panel?.sessionContext.session?.kernel;
      if (kernel) {
        frames = await readFrames(kernel);
        starting = false;
      }
    } catch (error) {
      console.warn(error);
      failed = true;
      starting = false;
    }
    // A newer request replaces this one
    if (request === this.lastRequest) {
      this.frames = frames;
      this.failed = failed;
      this.starting = starting;
      this._changed.emit();
    }
  }

  private async refreshFiles(): Promise<void> {
    const panel = this.panel;
    if (!panel) {
      return;
    }
    const folder = PathExt.dirname(panel.context.path);
    const found = await this.findCsv('', SEARCH_DEPTH);
    if (panel === this.panel) {
      this.files = found.map(path => PathExt.relative(folder, path)).sort();
      this._changed.emit();
    }
  }

  private async findCsv(folder: string, depth: number): Promise<string[]> {
    try {
      // JupyterLite leaves out the content of a subfolder unless asked for it
      const { content } = await this.contents.get(folder, { content: true });
      const nested = await Promise.all(
        (content as Contents.IModel[]).map(async item => {
          if (item.type === 'directory') {
            return depth > 1 ? this.findCsv(item.path, depth - 1) : [];
          }
          return /\.csv$/i.test(item.name) ? [item.path] : [];
        })
      );
      return nested.flat();
    } catch (error) {
      console.warn(error);
      return [];
    }
  }

  private _changed = new Signal<this, void>(this);
  private watched = new WeakSet<NotebookPanel>();
  private timer = 0;
  private lastRequest = 0;
}
