import { ReactWidget, UseSignal } from '@jupyterlab/ui-components';
import * as React from 'react';
import {
  DescribeForm,
  IFormProps,
  LinearRegressionForm,
  ReadCsvForm,
  ScatterForm
} from './forms';
import { SidebarModel } from './model';
import { strings } from './strings';

const { menus: M } = strings;

function Menu(props: {
  title: string;
  children: React.ReactNode;
}): JSX.Element {
  return (
    <details className="sl-Menu">
      <summary>{props.title}</summary>
      {props.children}
    </details>
  );
}

export class Sidebar extends ReactWidget {
  constructor(private model: SidebarModel) {
    super();
    this.addClass('sl-Sidebar');
  }

  protected render(): JSX.Element {
    const { model } = this;
    return (
      <UseSignal signal={model.changed}>
        {() => {
          if (!model.panel) {
            return <p className="sl-Note">{strings.noNotebook}</p>;
          }
          const props: IFormProps = {
            frames: model.frames,
            files: model.files,
            onInsert: code => model.insert(code)
          };
          // The key gives each notebook its own empty forms
          return (
            <div key={model.panel.id}>
              <header>
                <p className="sl-Note">{strings.intro}</p>
                <button
                  className="jp-mod-styled"
                  onClick={() => model.refresh()}
                >
                  {strings.refresh}
                </button>
              </header>
              {model.starting && (
                <p className="sl-Starting" role="status">
                  {strings.starting}
                </p>
              )}
              {model.failed && <p className="sl-Error">{strings.readFailed}</p>}
              <Menu title={M.data}>
                <ReadCsvForm {...props} />
                <DescribeForm {...props} />
              </Menu>
              <Menu title={M.tests}>
                <p className="sl-Note">{strings.comingSoon}</p>
              </Menu>
              <Menu title={M.plots}>
                <ScatterForm {...props} />
              </Menu>
              <Menu title={M.models}>
                <LinearRegressionForm {...props} />
              </Menu>
            </div>
          );
        }}
      </UseSignal>
    );
  }
}
