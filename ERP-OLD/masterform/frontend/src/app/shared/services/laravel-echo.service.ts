import { Injectable } from '@angular/core';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { CookieService } from 'ngx-cookie-service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LaravelEchoService {
  private echo: any = null;
  private cookie_value: string;

  constructor(private cookieService: CookieService) {
    this.cookie_value = this.cookieService.get('access_token');

    try {
      (window as any).Pusher = Pusher;

      this.echo = new Echo({
        broadcaster: 'pusher',
        key: 'app-key',
        cluster: 'mt1',
        wsHost: environment.wsHost,
        wsPort: 443,
        wssPort: 443,
        forceTLS: true,
        disableStats: true,
        enabledTransports: ['ws', 'wss'],
        authEndpoint: environment.broadcastAuthUrl,
        auth: {
          headers: {
            Authorization: `Bearer ${this.cookie_value}`
          }
        }
      });
    } catch (error) {
      console.warn('Laravel Echo init failed; ticket polling fallback will be used.', error);
      this.echo = null;
    }
  }

  /**
   * Subscribe to a public channel using the Wahtermelon naming pattern: `{channel}.{suffix}`.
   */
  subscribeToChannel(
    broadcasting: 'channel' | 'private' | 'presence',
    channel: string,
    suffix: string,
    event: string,
    callback: (data: any) => void
  ): void {
    if (!this.echo) {
      return;
    }

    try {
      this.echo[broadcasting](`${channel}.${suffix}`)
        .listen(`.${event}`, (data: any) => callback(data));
    } catch (error) {
      console.warn(`Failed to subscribe to ${channel}.${suffix}`, error);
    }
  }

  get isEnabled(): boolean {
    return !!this.echo;
  }
}
