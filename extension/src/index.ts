import {
  JupyterFrontEnd,
  JupyterFrontEndPlugin
} from '@jupyterlab/application';
import { INotebookTracker } from '@jupyterlab/notebook';
import { LabIcon } from '@jupyterlab/ui-components';
import { SidebarModel } from './model';
import { Sidebar } from './sidebar';
import { strings } from './strings';

const icon = new LabIcon({
  name: 'stats-lab-sidebar:icon',
  svgstr:
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" viewBox="0 0 24 24">' +
    '<path class="jp-icon3" fill="#616161" d="M4 20V11h4v9zm6 0V4h4v16zm6 0v-6h4v6z"/></svg>'
});

const plugin: JupyterFrontEndPlugin<void> = {
  id: 'stats-lab-sidebar:plugin',
  description: 'Point-and-click statistics sidebar for JupyterLab',
  autoStart: true,
  requires: [INotebookTracker],
  activate: (app: JupyterFrontEnd, tracker: INotebookTracker) => {
    const sidebar = new Sidebar(
      new SidebarModel(tracker, app.serviceManager.contents)
    );
    sidebar.id = 'stats-lab-sidebar';
    sidebar.title.icon = icon;
    sidebar.title.caption = strings.title;
    app.shell.add(sidebar, 'right', { rank: 1 });
    void app.restored.then(() => app.shell.activateById(sidebar.id));
  }
};

export default plugin;
