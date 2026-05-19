import pygame
import sys
from settings import *
from sprites import Player, Asteroid

class Game:
    def __init__(self):
        pygame.init()
        self.screen = pygame.display.set_mode((WIDTH, HEIGHT))
        pygame.display.set_caption("Asteroid Shooter")
        self.clock = pygame.time.Clock()
        self.font = pygame.font.SysFont(None, 36)
        self.running = True
        self.score = 0
        self.last_asteroid_spawn = pygame.time.get_ticks()
        self.current_asteroid_spawn_time = 2000
        self.current_asteroid_speed = 3
        
        self.all_sprites = pygame.sprite.Group()
        self.asteroids = pygame.sprite.Group()
        self.projectiles = pygame.sprite.Group()
        
        self.player = Player()
        self.all_sprites.add(self.player)

    def spawn_asteroid(self):
        now = pygame.time.get_ticks()
        if now - self.last_asteroid_spawn > self.current_asteroid_spawn_time:
            self.last_asteroid_spawn = now
            asteroid = Asteroid(self.current_asteroid_speed)
            self.all_sprites.add(asteroid)
            self.asteroids.add(asteroid)

    def events(self):
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                self.running = False
            elif event.type == pygame.KEYDOWN:
                if event.key == pygame.K_SPACE:
                    self.player.shoot(self.all_sprites, self.projectiles)

    def update(self):
        self.all_sprites.update()
        self.spawn_asteroid()

        # Colisão Projétil vs Asteroide
        hits = pygame.sprite.groupcollide(self.asteroids, self.projectiles, True, True)
        for hit in hits:
            self.score += 10
            
            # Aumentar dificuldade gradativamente a cada 50 pontos
            if self.score % 50 == 0:
                self.current_asteroid_speed += 0.5
                if self.current_asteroid_spawn_time > 500:
                    self.current_asteroid_spawn_time -= 150

        # Colisão Asteroide vs Player
        hits = pygame.sprite.spritecollide(self.player, self.asteroids, False)
        if hits:
            self.running = False

        # Verifica se algum asteroide chegou ao fim da tela
        for asteroid in self.asteroids:
            if asteroid.rect.top > HEIGHT:
                self.running = False

    def draw(self):
        self.screen.fill(BLACK)
        self.all_sprites.draw(self.screen)
        
        # Desenha pontuação
        score_text = self.font.render(f"Pontos: {self.score}", True, WHITE)
        self.screen.blit(score_text, (10, 10))
        
        pygame.display.flip()

    def run(self):
        while self.running:
            self.clock.tick(FPS)
            self.events()
            self.update()
            self.draw()
        
        # Tela de Game Over
        self.screen.fill(BLACK)
        game_over_text = self.font.render(f"GAME OVER - Pontos: {self.score}", True, RED)
        text_rect = game_over_text.get_rect(center=(WIDTH/2, HEIGHT/2))
        self.screen.blit(game_over_text, text_rect)
        pygame.display.flip()
        
        pygame.time.wait(3000)
        pygame.quit()
        sys.exit()

if __name__ == "__main__":
    game = Game()
    game.run()
