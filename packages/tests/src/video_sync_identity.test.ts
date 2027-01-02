import fs from 'fs';
import path from 'path';
import vm from 'vm';

function loadVideoSyncSession() {
  const source = fs.readFileSync(
    path.join(__dirname, '../../server/legacy/apps/vellum-video-sync/sync-session.js'),
    'utf8'
  );
  const context: any = {
    console,
    Date,
    Math,
    Promise,
    setTimeout,
    clearTimeout,
    performance: { now: () => Date.now() },
    window: {},
  };
  vm.createContext(context);
  vm.runInContext(source, context, { filename: 'sync-session.js' });
  return context.window.VideoSyncSession;
}

function loadVideoHostBridge() {
  const source = fs.readFileSync(
    path.join(__dirname, '../../server/legacy/apps/vellum-video-sync/host-bridge.js'),
    'utf8'
  );
  const outbound: any[] = [];
  const messageHandlers: Array<(event: any) => void> = [];
  const hostWindow = {
    postMessage: jest.fn((message: any) => outbound.push(message)),
  };
  const windowObject: any = {
    parent: hostWindow,
    location: { origin: 'https://example.org' },
    opener: null,
    setTimeout,
    clearTimeout,
    addEventListener: jest.fn((type: string, handler: (event: any) => void) => {
      if (type === 'message') messageHandlers.push(handler);
    }),
  };
  const context: any = {
    console,
    Date,
    Map,
    Promise,
    setTimeout,
    clearTimeout,
    window: windowObject,
  };
  vm.createContext(context);
  vm.runInContext(source, context, { filename: 'host-bridge.js' });
  return {
    bridge: windowObject.VideoSyncHostBridge,
    outbound,
    dispatch(data: any) {
      messageHandlers.forEach((handler) => handler({ data, source: hostWindow, origin: windowObject.location.origin }));
    },
  };
}

describe('Video Sync identity routing', () => {
  it('publishes reliable commands through the shared VellumOS sync API', async () => {
    const runtime = loadVideoHostBridge();
    const pending = runtime.bridge.relay('player_login', 'vellum-video-sync:room', {
      type: 'play',
    }, {
      reliable: true,
      ttlMs: 45000,
    });
    const request = runtime.outbound[runtime.outbound.length - 1];

    expect(request).toMatchObject({
      type: 'coc-app-sync-publish',
      recipient: 'player_login',
      channel: 'vellum-video-sync:room',
      reliable: true,
      ttlMs: 45000,
    });
    runtime.dispatch({
      type: 'coc-host-sync-result',
      requestId: request.requestId,
      success: true,
    });
    await expect(pending).resolves.toBe(true);
  });

  it('maps subscribed sync messages back to the existing Video relay event', async () => {
    const runtime = loadVideoHostBridge();
    const received: any[] = [];
    runtime.bridge.on('relay', (event: any) => received.push(event));
    const pending = runtime.bridge.subscribe('vellum-video-sync:room');
    const request = runtime.outbound[runtime.outbound.length - 1];
    expect(request).toMatchObject({
      type: 'coc-app-sync-subscribe',
      channel: 'vellum-video-sync:room',
    });
    runtime.dispatch({
      type: 'coc-host-sync-result',
      requestId: request.requestId,
      success: true,
    });
    await expect(pending).resolves.toBe(true);

    runtime.dispatch({
      type: 'coc-host-sync-message',
      channel: 'vellum-video-sync:room',
      from: 'Player Display',
      fromLogin: 'player_login',
      payload: { type: 'pause' },
      reliability: { messageId: 'video-1', sequence: 12, createdAt: Date.now() },
    });

    expect(received).toEqual([expect.objectContaining({
      channel: 'vellum-video-sync:room',
      fromLogin: 'player_login',
      payload: { type: 'pause' },
      reliability: expect.objectContaining({ messageId: 'video-1', sequence: 12 }),
    })]);
  });

  it('sends one shared reliable message instead of a local repeat burst', async () => {
    const Sync = loadVideoSyncSession();
    const relay = jest.fn().mockResolvedValue(true);
    const session = new Sync.Session({
      bridge: { relay },
      sessionId: 'room',
      senderId: 'gm_login',
      senderName: 'GM',
      isGm: true,
    });
    const payload = session.basePayload('play');

    await session.sendReliable(payload, 'player_login', { repeats: 6, intervalMs: 80 });

    expect(relay).toHaveBeenCalledTimes(1);
    expect(relay).toHaveBeenCalledWith(
      'player_login',
      'vellum-video-sync:room',
      payload,
      { reliable: true, ttlMs: 45000 }
    );
  });

  it('rejects a reliable send when every shared transport target rejects it', async () => {
    const Sync = loadVideoSyncSession();
    const session = new Sync.Session({
      bridge: { relay: jest.fn().mockRejectedValue(new Error('unsupported message')) },
      sessionId: 'room',
      senderId: 'gm_login',
      senderName: 'GM',
      isGm: true,
    });

    await expect(session.sendReliable(session.basePayload('stop'), 'player_login'))
      .rejects.toThrow('Reliable Video Sync command was not accepted by VellumOS.');
  });

  it('moves the shared subscription when the Video session changes', () => {
    const Sync = loadVideoSyncSession();
    const relay = jest.fn().mockResolvedValue(true);
    const subscribe = jest.fn().mockResolvedValue(true);
    const unsubscribe = jest.fn().mockResolvedValue(true);
    const session = new Sync.Session({
      bridge: { relay, subscribe, unsubscribe },
      sessionId: 'first',
      senderId: 'gm_login',
      senderName: 'GM',
      isGm: true,
    });

    expect(subscribe).toHaveBeenCalledWith('vellum-video-sync:first');
    session.setSessionId('second');
    expect(unsubscribe).toHaveBeenCalledWith('vellum-video-sync:first');
    expect(subscribe).toHaveBeenLastCalledWith('vellum-video-sync:second');
  });

  it('ignores a reliable playback command replayed after its safe age window', () => {
    const Sync = loadVideoSyncSession();
    const session = new Sync.Session({
      bridge: { relay: jest.fn().mockResolvedValue(true) },
      sessionId: 'room',
      senderId: 'player_login',
      senderName: 'Player',
      isGm: false,
    });
    const messages: any[] = [];
    session.on('message', (message: any) => messages.push(message));
    const payload = {
      schema: Sync.schema,
      type: 'play',
      sessionId: 'room',
      sequence: 1,
      senderId: 'gm_login',
      senderName: 'GM',
      senderRole: 'gm',
      controllerId: 'gm_login',
      controllerIsGm: true,
      controllerNow: Date.now(),
      effectiveAtController: Date.now(),
    };

    session.handleRelay({
      channel: 'vellum-video-sync:room',
      fromLogin: 'gm_login',
      payload,
      reliability: { messageId: 'old-play', createdAt: Date.now() - 46000 },
    });
    expect(messages).toEqual([]);

    session.handleRelay({
      channel: 'vellum-video-sync:room',
      fromLogin: 'gm_login',
      payload,
      reliability: { messageId: 'fresh-play', createdAt: Date.now() },
    });
    expect(messages).toHaveLength(1);
  });

  it('keeps fromLogin from the host relay event', () => {
    const source = fs.readFileSync(
      path.join(__dirname, '../../server/legacy/apps/vellum-video-sync/host-bridge.js'),
      'utf8'
    );

    expect(source).toMatch(/fromLogin:\s*data\.fromLogin\s*\|\|\s*''/);
  });

  it('responds to Video Sync hello using login username, not display alias', () => {
    const Sync = loadVideoSyncSession();
    const session = new Sync.Session({
      bridge: { relay: jest.fn().mockResolvedValue(true) },
      sessionId: 'room',
      senderId: 'player_login',
      senderName: 'Player Display',
      isGm: false,
    });
    const requests: any[] = [];
    session.on('stateRequested', (request: any) => requests.push(request));

    session.handleRelay({
      channel: 'vellum-video-sync:room',
      from: 'GM Display Alias',
      fromLogin: 'gm_login',
      payload: {
        schema: Sync.schema,
        type: 'hello',
        sessionId: 'room',
        sequence: 1,
        senderId: 'gm_login',
        senderName: 'GM Display Alias',
        senderRole: 'gm',
      },
    });

    expect(requests).toEqual([{ recipient: 'gm_login', hello: true }]);
  });

  it('responds to Video Sync ping using login username, not display alias', () => {
    const Sync = loadVideoSyncSession();
    const relay = jest.fn().mockResolvedValue(true);
    const session = new Sync.Session({
      bridge: { relay },
      sessionId: 'room',
      senderId: 'player_login',
      senderName: 'Player Display',
      isGm: false,
    });

    session.handleRelay({
      channel: 'vellum-video-sync:room',
      from: 'GM Display Alias',
      fromLogin: 'gm_login',
      payload: {
        schema: Sync.schema,
        type: 'ping',
        sessionId: 'room',
        sequence: 1,
        senderId: 'gm_login',
        senderName: 'GM Display Alias',
        senderRole: 'gm',
        pingId: 'ping-1',
        pingSentAt: Date.now(),
        pingSentMono: 1,
      },
    });

    expect(relay).toHaveBeenCalledTimes(1);
    expect(relay.mock.calls[0][0]).toBe('gm_login');
    expect(relay.mock.calls[0][2]).toMatchObject({
      type: 'pong',
      senderId: 'player_login',
      pingId: 'ping-1',
    });
  });

  it('direct-targets known peers for state updates', async () => {
    const Sync = loadVideoSyncSession();
    const relay = jest.fn().mockResolvedValue(true);
    const session = new Sync.Session({
      bridge: { relay },
      sessionId: 'room',
      senderId: 'gm_login',
      senderName: 'GM Display',
      isGm: true,
    });

    session.handleRelay({
      channel: 'vellum-video-sync:room',
      from: 'Player Display Alias',
      fromLogin: 'player_login',
      payload: {
        schema: Sync.schema,
        type: 'presence',
        sessionId: 'room',
        sequence: 1,
        senderId: 'player_login',
        senderName: 'Player Display Alias',
        senderRole: 'player',
      },
    });
    relay.mockClear();

    await session.sendState('heartbeat', { videoUrl: 'movie.webm', paused: false }, { leadMs: 0 });

    expect(relay).toHaveBeenCalledTimes(1);
    expect(relay.mock.calls[0][0]).toBe('player_login');
    expect(relay.mock.calls[0][1]).toBe('vellum-video-sync:room');
    expect(relay.mock.calls[0][2]).toMatchObject({
      type: 'heartbeat',
      senderId: 'gm_login',
    });
  });
});
