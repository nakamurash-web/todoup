// Instagram Story風アンケートアプリケーション
class SurveyApp {
    constructor() {
        this.currentScreen = 0;
        this.totalScreens = 5; // 4問 + 完了画面
        this.answers = {};
        this.isTransitioning = false;

        // DOM要素
        this.screens = document.querySelectorAll('.screen');
        this.videos = document.querySelectorAll('.video-bg');
        this.progressBars = document.querySelectorAll('.progress-bar');
        this.tapLeft = document.getElementById('tapLeft');
        this.tapRight = document.getElementById('tapRight');

        this.init();
    }

    init() {
        // イベントリスナーの設定
        this.setupEventListeners();

        // 最初の動画を再生
        this.playCurrentVideo();

        // 次の動画をプリロード
        this.preloadNextVideo();

        // プログレスバーを更新
        this.updateProgressBar();
    }

    setupEventListeners() {
        // 左タップ（前へ）
        this.tapLeft.addEventListener('click', () => {
            if (!this.isTransitioning) {
                this.goToPrevious();
            }
        });

        // 右タップ（次へ）
        this.tapRight.addEventListener('click', () => {
            if (!this.isTransitioning) {
                this.goToNext();
            }
        });

        // 選択肢のクリックイベント
        this.screens.forEach((screen, index) => {
            const options = screen.querySelectorAll('.option-btn');
            options.forEach(option => {
                option.addEventListener('click', (e) => {
                    this.handleOptionClick(e, index);
                });
            });
        });

        // タブが非表示になった時に動画を停止
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.videos.forEach(video => video.pause());
            } else {
                this.playCurrentVideo();
            }
        });
    }

    handleOptionClick(e, screenIndex) {
        if (this.isTransitioning) return;

        const button = e.target;
        const value = button.dataset.value;

        // 選択状態を表示
        button.classList.add('selected');

        // 回答を保存
        this.answers[`question_${screenIndex + 1}`] = value;

        // 他の選択肢を無効化
        const allOptions = button.parentElement.querySelectorAll('.option-btn');
        allOptions.forEach(opt => {
            if (opt !== button) {
                opt.style.pointerEvents = 'none';
                opt.style.opacity = '0.5';
            }
        });

        // 0.6秒後に次の画面へ自動遷移
        setTimeout(() => {
            this.goToNext();

            // 選択状態をリセット（次回表示時のため）
            setTimeout(() => {
                button.classList.remove('selected');
                allOptions.forEach(opt => {
                    opt.style.pointerEvents = '';
                    opt.style.opacity = '';
                });
            }, 500);
        }, 600);
    }

    goToNext() {
        if (this.currentScreen < this.totalScreens - 1) {
            this.transitionToScreen(this.currentScreen + 1);
        }
    }

    goToPrevious() {
        if (this.currentScreen > 0) {
            this.transitionToScreen(this.currentScreen - 1);
        }
    }

    transitionToScreen(newScreen) {
        if (this.isTransitioning) return;

        this.isTransitioning = true;
        const oldScreen = this.currentScreen;

        // 画面遷移
        this.screens[oldScreen].classList.remove('active');
        this.screens[newScreen].classList.add('active');

        // 動画切り替え
        this.videos[oldScreen].classList.remove('active');
        this.videos[newScreen].classList.add('active');

        // 現在の画面を更新
        this.currentScreen = newScreen;

        // プログレスバー更新
        this.updateProgressBar();

        // 動画再生
        this.playCurrentVideo();

        // 次の動画をプリロード
        this.preloadNextVideo();

        // 遷移完了
        setTimeout(() => {
            this.isTransitioning = false;
        }, 500);

        // 完了画面に到達した場合、左タップを無効化
        if (this.currentScreen === this.totalScreens - 1) {
            this.tapLeft.style.display = 'none';
            this.tapRight.style.display = 'none';
            console.log('アンケート回答:', this.answers);
        } else {
            this.tapLeft.style.display = '';
            this.tapRight.style.display = '';
        }
    }

    updateProgressBar() {
        this.progressBars.forEach((bar, index) => {
            bar.classList.remove('active', 'completed');

            if (index < this.currentScreen) {
                bar.classList.add('completed');
            } else if (index === this.currentScreen) {
                bar.classList.add('active');
            }
        });
    }

    playCurrentVideo() {
        const currentVideo = this.videos[this.currentScreen];
        if (currentVideo) {
            // すべての動画を停止
            this.videos.forEach(video => video.pause());

            // 現在の動画を再生
            currentVideo.currentTime = 0;
            const playPromise = currentVideo.play();

            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.log('動画再生エラー:', error);
                    // 自動再生がブロックされた場合の処理
                });
            }
        }
    }

    preloadNextVideo() {
        const nextIndex = this.currentScreen + 1;
        if (nextIndex < this.totalScreens) {
            const nextVideo = this.videos[nextIndex];
            if (nextVideo && nextVideo.readyState < 4) {
                nextVideo.load();
            }
        }
    }
}

// アプリケーション起動
document.addEventListener('DOMContentLoaded', () => {
    // 少し遅延させて動画の読み込みを待つ
    setTimeout(() => {
        new SurveyApp();
    }, 100);
});

// ページ読み込み時に最初の動画をプリロード
window.addEventListener('load', () => {
    const firstVideo = document.querySelector('.video-bg[data-index="0"]');
    if (firstVideo) {
        firstVideo.load();
    }
});
