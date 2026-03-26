import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {ReactiveFormsModule, FormControl, FormGroup} from '@angular/forms';
import {NewsService} from './news.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <div class="p-6 max-w-2xl mx-auto">
      <h1 class="text-3xl font-bold mb-6">News Audio Summarizer</h1>
      <form [formGroup]="form" (ngSubmit)="generateSummary()" class="space-y-4">
        <div>
          <label for="sources" class="block text-sm font-medium">Sources (comma separated)</label>
          <input id="sources" formControlName="sources" class="w-full border p-2 rounded" placeholder="e.g. BBC, NYT" />
        </div>
        <div>
          <label for="categories" class="block text-sm font-medium">Categories (comma separated)</label>
          <input id="categories" formControlName="categories" class="w-full border p-2 rounded" placeholder="e.g. technology, politics" />
        </div>
        <div>
          <label for="length" class="block text-sm font-medium">Length</label>
          <select id="length" formControlName="length" class="w-full border p-2 rounded">
            <option value="Short">Short (1-2 min)</option>
            <option value="Medium">Medium (3-5 min)</option>
            <option value="Long">Long (5-7 min)</option>
          </select>
        </div>
        <button type="submit" class="bg-blue-500 text-white p-2 rounded" [disabled]="loading()">
          {{loading() ? 'Generating...' : 'Generate Summary'}}
        </button>
      </form>

      @if (audioUrl()) {
        <div class="mt-6">
          <audio [src]="audioUrl()" controls class="w-full"></audio>
        </div>
      }
    </div>
  `,
})
export class App {
  private newsService = inject(NewsService);
  loading = signal(false);
  audioUrl = signal<string | null>(null);

  form = new FormGroup({
    sources: new FormControl(''),
    categories: new FormControl(''),
    length: new FormControl('Short'),
  });

  async generateSummary() {
    this.loading.set(true);
    try {
      const sources = this.form.value.sources?.split(',').map(s => s.trim()) || [];
      const categories = this.form.value.categories?.split(',').map(c => c.trim()) || [];
      const length = (this.form.value.length || 'Short') as 'Short' | 'Medium' | 'Long';

      const summary = await this.newsService.getNewsSummary(sources, categories, length);
      const audioUrl = await this.newsService.generateAudio(summary);
      this.audioUrl.set(audioUrl);
    } catch (e) {
      console.error(e);
      alert('Failed to generate summary.');
    } finally {
      this.loading.set(false);
    }
  }
}
