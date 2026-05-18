import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GymLandingComponent } from './gym-landing.component';

describe('GymLandingComponent', () => {
  let component: GymLandingComponent;
  let fixture: ComponentFixture<GymLandingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GymLandingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GymLandingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
